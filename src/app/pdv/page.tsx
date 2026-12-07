'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useCart, Product } from '@/hooks/useCart';
import { useToast } from '@/components/Toast';
import { completeSale } from '@/lib/actions';
import { ProductGrid } from './components/ProductGrid';
import { CartSidebar } from './components/CartSidebar';
import { CheckoutActions } from './components/CheckoutActions';
import { ClientSelector } from './components/ClientSelector';

interface Client {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
}

const PDVPage = () => {
  const {
    cart,
    discount,
    surcharge,
    setDiscount,
    setSurcharge,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    total,
  } = useCart();

  const { showToast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState('DINHEIRO');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastSaleId, setLastSaleId] = useState<number | null>(null);
  const [amountReceived, setAmountReceived] = useState<number | string>('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [dueDate, setDueDate] = useState('');

  const handleAddToCart = (product: Product) => {
    if (isSuccess) setIsSuccess(false);
    addToCart(product);
  };

  const handleFinalize = useCallback(async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'RECEBER_DEPOIS' && !selectedClient) {
      showToast('Selecione um cliente para venda a prazo', 'error');
      return;
    }
    if (paymentMethod === 'RECEBER_DEPOIS' && !dueDate) {
      showToast('Selecione uma data de vencimento', 'error');
      return;
    }
    if (paymentMethod === 'DINHEIRO' && typeof amountReceived === 'number' && amountReceived < total) {
      showToast('Valor recebido é menor que o total', 'error');
      return;
    }
    setIsLoading(true);
    try {
      const res = await completeSale({
        paymentMethod,
        discount,
        total,
        clientId: selectedClient?.id,
        dueDate: paymentMethod === 'RECEBER_DEPOIS' ? dueDate : undefined,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.sellPrice,
        })),
      });
      if (res.success && res.sale) {
        setLastSaleId(res.sale.id);
        setIsSuccess(true);
        clearCart();
        setAmountReceived('');
        setSelectedClient(null);
        setDueDate('');
        showToast('Venda finalizada com sucesso!', 'success');
      } else {
        showToast(res.error || 'Erro ao finalizar venda', 'error');
      }
    } catch (error) {
      console.error('Erro ao finalizar venda:', error);
      showToast('Erro ao processar venda', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [cart, total, paymentMethod, selectedClient, dueDate, amountReceived, discount, showToast, clearCart]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F9') {
        e.preventDefault();
        handleFinalize();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFinalize]);

  return (
    <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-4rem)] gap-6">
      <ProductGrid onAddToCart={handleAddToCart} />

      <div className="w-full lg:w-[380px] shrink-0 flex flex-col gap-3 min-h-0">
        <div className="flex-1 flex flex-col min-h-[360px] bg-white border border-slate-200 rounded-xl overflow-hidden">
          <CartSidebar
            items={cart}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            isSuccess={isSuccess}
            lastSaleId={lastSaleId}
            onNewSale={() => setIsSuccess(false)}
          />

          <CheckoutActions
            subtotal={subtotal}
            total={total}
            discount={discount}
            surcharge={surcharge}
            setDiscount={setDiscount}
            setSurcharge={setSurcharge}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            amountReceived={amountReceived}
            setAmountReceived={setAmountReceived}
            dueDate={dueDate}
            setDueDate={setDueDate}
            isLoading={isLoading}
            onFinalize={handleFinalize}
            isDisabled={cart.length === 0 || isSuccess}
          />
        </div>

        <ClientSelector
          selectedClient={selectedClient}
          onSelect={setSelectedClient}
        />
      </div>
    </div>
  );
};

export default PDVPage;
