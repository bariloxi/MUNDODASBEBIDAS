'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { prisma } from './prisma';
import { Prisma } from '@prisma/client';

export async function createProduct(formData: FormData) {
  try {
    const name = formData.get('name') as string;
    const categoryId = parseInt(formData.get('categoryId') as string);
    const brand = (formData.get('brand') as string)?.trim() || null;
    const volume = (formData.get('volume') as string)?.trim() || null;
    const barcode = (formData.get('barcode') as string)?.trim() || null;
    const costPrice = parseFloat(formData.get('costPrice') as string);
    const sellPrice = parseFloat(formData.get('sellPrice') as string);
    const stock = parseInt(formData.get('stock') as string) || 0;
    const minStock = parseInt(formData.get('minStock') as string) || 5;
    const expiry = formData.get('expiry') ? new Date(formData.get('expiry') as string) : null;

    if (!name || isNaN(categoryId) || isNaN(costPrice) || isNaN(sellPrice)) {
      throw new Error('Dados inválidos para o produto');
    }

    await prisma.product.create({
      data: {
        name,
        categoryId,
        brand,
        volume,
        barcode,
        costPrice,
        sellPrice,
        stock,
        minStock,
        expiry,
      },
    });

    revalidatePath('/products');
    revalidatePath('/inventory');
    revalidatePath('/pdv');
  } catch (error) {
    console.error('Error creating product:', error);
  }
  redirect('/products');
}

export async function getCategories() {
  return await prisma.category.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function searchProducts(term: string) {
  if (!term) {
    return await prisma.product.findMany({
      take: 200,
      include: { category: true },
      where: { stock: { gt: 0 } },
      orderBy: { name: 'asc' },
    });
  }

  return await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: term, mode: 'insensitive' } },
        { brand: { contains: term, mode: 'insensitive' } },
        { barcode: { contains: term, mode: 'insensitive' } },
      ],
      stock: { gt: 0 },
    },
    include: { category: true },
    take: 100,
    orderBy: { name: 'asc' },
  });
}

export async function completeSale(data: {
  userId?: number;
  paymentMethod: string;
  discount: number;
  total: number;
  clientId?: number;
  dueDate?: string;
  items: { productId: number; quantity: number; price: number }[];
}) {
  let activeUserId = data.userId || 1;
  try {
    const user = await getCurrentUser();
    activeUserId = user?.id || data.userId || 1;

    const sale = await prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          userId: activeUserId,
          paymentMethod: data.paymentMethod,
          discount: data.discount,
          total: data.total,
          status: data.paymentMethod === 'RECEBER_DEPOIS' ? 'AGUARDANDO_PAGAMENTO' : 'CONCLUIDA',
          clientId: data.clientId || null,
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          items: {
            create: data.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
      });

      for (const item of data.items) {
        const updatedProduct = await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        await tx.log.create({
          data: {
            event: 'STOCK_DECREMENT',
            details: `Venda #${newSale.id}: ${updatedProduct.name} (-${item.quantity}). Estoque: ${updatedProduct.stock}`,
            userId: activeUserId,
          },
        });
      }

      return newSale;
    });

    await createLog('SALE_COMPLETE', `Venda #${sale.id} finalizada. Total: R$ ${data.total.toFixed(2)}`, activeUserId);

    revalidatePath('/products');
    revalidatePath('/inventory');
    revalidatePath('/clients');
    revalidatePath('/pdv');
    revalidatePath('/');
    return { success: true, sale };
  } catch (error) {
    console.error('Error completing sale:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    await createLog('SALE_ERROR', `Falha ao processar venda: ${errorMessage}`, activeUserId);
    return { success: false, error: 'Erro ao processar venda. Verifique se há estoque suficiente.' };
  }
}

export async function cancelSale(saleId: number) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id: saleId },
        include: { items: true },
      });

      if (!sale) throw new Error('Venda não encontrada');
      if (sale.status === 'CANCELADA') throw new Error('Venda já está cancelada');

      const updatedSale = await tx.sale.update({
        where: { id: saleId },
        data: { status: 'CANCELADA' },
      });

      for (const item of sale.items) {
        const product = await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });

        await tx.log.create({
          data: {
            event: 'STOCK_REVERSAL',
            details: `Cancelamento Venda #${saleId}: ${product.name} (+${item.quantity}). Estoque: ${product.stock}`,
            userId: sale.userId,
          },
        });
      }

      return updatedSale;
    });

    await createLog('SALE_CANCEL', `Venda #${saleId} cancelada. Estoque revertido.`);

    revalidatePath('/pdv');
    revalidatePath('/products');
    revalidatePath('/inventory');
    revalidatePath('/clients');
    revalidatePath('/');

    return { success: true, sale: result };
  } catch (error) {
    console.error('Error cancelling sale:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erro ao cancelar venda' };
  }
}

export async function updateSaleStatus(id: number, status: string) {
  await prisma.sale.update({
    where: { id },
    data: { status },
  });
  revalidatePath('/pdv');
  revalidatePath('/clients');
  revalidatePath('/');
}

export async function getSettings() {
  const settings = await prisma.setting.findMany();
  return settings.reduce((acc: Record<string, string>, setting) => {
    acc[setting.key] = setting.value;
    return acc;
  }, {});
}

export async function updateSettings(data: Record<string, string>) {
  for (const [key, value] of Object.entries(data)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  await createLog('SETTINGS_UPDATE', 'Configurações atualizadas');
  revalidatePath('/settings');
}

export async function createLog(event: string, details?: string, userId?: number) {
  try {
    await prisma.log.create({
      data: { event, details, userId },
    });
  } catch (error) {
    console.error('Error creating log:', error);
  }
}

export async function getLogs() {
  return await prisma.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function getUsers() {
  return await prisma.user.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function createUser(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const role = formData.get('role') as string;

  try {
    await prisma.user.create({
      data: { name, email, password, role },
    });

    await createLog('USER_CREATE', `Usuário ${name} criado (${role})`);
    revalidatePath('/settings');
  } catch (error) {
    console.error('Error creating user:', error);
  }
}

export async function updateUser(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const role = formData.get('role') as string;
  const password = formData.get('password') as string;

  const data: Prisma.UserUpdateInput = { name, email, role };
  if (password) data.password = password;

  try {
    await prisma.user.update({
      where: { id },
      data,
    });

    await createLog('USER_UPDATE', `Usuário ID ${id} atualizado`);
    revalidatePath('/settings');
  } catch (error) {
    console.error('Error updating user:', error);
  }
}

export async function deleteUser(id: number) {
  await prisma.user.delete({
    where: { id },
  });

  await createLog('USER_DELETE', `Usuário ID ${id} removido`);
  revalidatePath('/settings');
}

export async function getClients() {
  return await prisma.client.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getClientPendingSales(clientId: number) {
  return await prisma.sale.findMany({
    where: {
      clientId,
      status: 'AGUARDANDO_PAGAMENTO',
    },
    include: {
      items: {
        include: { product: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createClient(formData: FormData) {
  try {
    const name = formData.get('name') as string;
    const phone = (formData.get('phone') as string)?.trim() || null;
    const address = (formData.get('address') as string)?.trim() || null;

    if (!name) throw new Error('Nome é obrigatório');

    await prisma.client.create({
      data: { name, phone, address },
    });

    revalidatePath('/clients');
  } catch (error) {
    console.error('Error creating client:', error);
  }
  redirect('/clients');
}

export async function createClientQuick(data: { name: string; phone?: string; address?: string }) {
  try {
    const name = data.name?.trim();
    const phone = data.phone?.trim() || null;
    const address = data.address?.trim() || null;

    if (!name) return { success: false, error: 'Nome é obrigatório' };

    const client = await prisma.client.create({
      data: { name, phone, address },
    });

    revalidatePath('/clients');
    revalidatePath('/pdv');
    return { success: true, client };
  } catch (error) {
    console.error('Error in createClientQuick:', error);
    return { success: false, error: 'Erro ao cadastrar cliente' };
  }
}

export async function deleteProduct(id: number) {
  await prisma.product.delete({
    where: { id },
  });
  revalidatePath('/products');
  revalidatePath('/inventory');
  revalidatePath('/pdv');
}

export async function getProduct(id: number) {
  return await prisma.product.findUnique({
    where: { id },
  });
}

export async function updateProduct(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const categoryId = parseInt(formData.get('categoryId') as string);
  const brand = (formData.get('brand') as string)?.trim() || null;
  const volume = (formData.get('volume') as string)?.trim() || null;
  const barcode = (formData.get('barcode') as string)?.trim() || null;
  const costPrice = parseFloat(formData.get('costPrice') as string);
  const sellPrice = parseFloat(formData.get('sellPrice') as string);
  const stock = parseInt(formData.get('stock') as string) || 0;
  const minStock = parseInt(formData.get('minStock') as string) || 5;
  const expiry = formData.get('expiry') ? new Date(formData.get('expiry') as string) : null;

  try {
    await prisma.product.update({
      where: { id },
      data: {
        name,
        categoryId,
        brand,
        volume,
        barcode,
        costPrice,
        sellPrice,
        stock,
        minStock,
        expiry,
      },
    });

    revalidatePath('/products');
    revalidatePath('/inventory');
    revalidatePath('/pdv');
  } catch (error) {
    console.error('Error updating product:', error);
  }
  redirect('/products');
}

export async function deleteClient(id: number) {
  await prisma.client.delete({
    where: { id },
  });
  revalidatePath('/clients');
}

export async function getClient(id: number) {
  return await prisma.client.findUnique({
    where: { id },
  });
}

export async function updateClient(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const phone = (formData.get('phone') as string)?.trim() || null;
  const address = (formData.get('address') as string)?.trim() || null;

  await prisma.client.update({
    where: { id },
    data: { name, phone, address },
  });

  revalidatePath('/clients');
  redirect('/clients');
}

export async function updateStock(productId: number, newStock: number) {
  try {
    await prisma.product.update({
      where: { id: productId },
      data: { stock: newStock },
    });
    revalidatePath('/inventory');
    revalidatePath('/products');
    revalidatePath('/pdv');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error updating stock:', error);
    return { success: false, error: 'Erro ao atualizar estoque' };
  }
}

export async function getSales() {
  return await prisma.sale.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      client: true,
      user: true,
      items: {
        include: { product: true },
      },
    },
  });
}

export async function resetOperationalData() {
  try {
    await prisma.$transaction([
      prisma.invoice.deleteMany(),
      prisma.saleItem.deleteMany(),
      prisma.sale.deleteMany(),
      prisma.product.deleteMany(),
      prisma.client.deleteMany(),
      prisma.expense.deleteMany(),
      prisma.log.deleteMany(),
    ]);

    revalidatePath('/pdv');
    revalidatePath('/products');
    revalidatePath('/inventory');
    revalidatePath('/clients');
    revalidatePath('/settings');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error resetting data:', error);
    return { success: false, error: 'Erro ao zerar dados' };
  }
}

export async function login(formData: FormData) {
  try {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
      return { success: false, error: 'E-mail e senha são obrigatórios' };
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.password !== password) {
      return { success: false, error: 'Credenciais inválidas' };
    }

    const cookieStore = await cookies();
    cookieStore.set('session', user.id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
      sameSite: 'lax',
    });

    return { success: true };
  } catch (error) {
    console.error('CRITICAL LOGIN ERROR:', error);
    const message = error instanceof Error ? error.message : String(error);

    if (message.includes('PrismaClient') || message.includes('DATABASE_URL')) {
      return { success: false, error: 'Erro de conexão com o banco de dados.' };
    }

    return { success: false, error: `Erro na autenticação: ${message.substring(0, 60)}` };
  }
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
  redirect('/login');
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('session')?.value;

    if (!sessionId) return null;

    return await prisma.user.findUnique({
      where: { id: parseInt(sessionId) },
    });
  } catch (error) {
    console.error('FAILED TO GET CURRENT USER:', error);
    return null;
  }
}
