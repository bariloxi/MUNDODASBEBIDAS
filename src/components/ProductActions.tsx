'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Edit2, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { deleteProduct } from '@/lib/actions';

interface ProductActionsProps {
  productId: number;
  productName: string;
}

const ProductActions: React.FC<ProductActionsProps> = ({ productId, productName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowConfirm(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProduct(productId);
      setIsOpen(false);
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      alert('Erro ao excluir produto. Verifique se ele possui vendas vinculadas.');
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        ref={buttonRef}
        onClick={() => {
          if (!isOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setMenuPos({
              top: rect.bottom + 4,
              right: window.innerWidth - rect.right,
            });
          }
          setIsOpen(!isOpen);
        }}
        className="p-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        aria-label="Ações do produto"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && menuPos && (
        <div
          style={{ top: menuPos.top, right: menuPos.right }}
          className="fixed w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden text-left"
        >
          {!showConfirm ? (
            <div className="py-1">
              <Link
                href={`/products/edit/${productId}`}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Edit2 size={14} className="text-slate-500" />
                Editar
              </Link>
              <button
                onClick={() => setShowConfirm(true)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Excluir
              </button>
            </div>
          ) : (
            <div className="p-3.5 space-y-3">
              <p className="text-xs text-slate-600">
                Excluir <span className="font-semibold text-slate-900">{productName}</span>?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Não
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 flex items-center justify-center"
                >
                  {isDeleting ? <Loader2 size={12} className="animate-spin" /> : 'Excluir'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductActions;
