import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, ShoppingBag, AlertTriangle } from 'lucide-react';
import type { Product } from './types';
import { formatCurrency } from './formatters';
import { useApp } from './AppContext';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { addToCart } = useApp();
  const [quantidade, setQuantidade] = useState(1);
  const [observacao, setObservacao] = useState('');

  useEffect(() => {
    setQuantidade(1);
    setObservacao('');
  }, [product]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!product) return null;

  const isAvailable = product.disponivel && product.estoque > 0;
  const subtotal = product.preco * quantidade;

  const handleConfirm = () => {
    addToCart(product, quantidade, observacao.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="relative h-56 sm:h-64 bg-stone-100">
          <img
            src={product.imagem}
            alt={product.nome}
            className={`w-full h-full object-cover ${!isAvailable ? 'grayscale' : ''}`}
          />
          <button
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              {product.categoria}
            </span>
            <h2 id="modal-product-title" className="text-xl font-extrabold text-stone-900 mt-0.5">
              {product.nome}
            </h2>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">{product.descricao}</p>
          </div>

          {!isAvailable ? (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800 text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
              <span>Este produto está esgotado no momento e não pode ser adicionado ao pedido.</span>
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="product-obs"
                  className="block text-sm font-semibold text-stone-700 mb-1.5"
                >
                  Alguma observação? <span className="text-stone-400 font-normal">(opcional)</span>
                </label>
                <textarea
                  id="product-obs"
                  rows={2}
                  maxLength={140}
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Ex: Tirar cebola, ponto da carne, talheres descartáveis..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-4 border-t border-stone-100">
                <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                    disabled={quantidade <= 1}
                    aria-label="Diminuir quantidade"
                    className="p-3 text-stone-700 hover:bg-stone-100 disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-bold text-stone-900 select-none">{quantidade}</span>
                  <button
                    type="button"
                    onClick={() => setQuantidade((q) => Math.min(product.estoque, q + 1))}
                    disabled={quantidade >= product.estoque}
                    aria-label="Aumentar quantidade"
                    className="p-3 text-stone-700 hover:bg-stone-100 disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="flex-1 flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-5 rounded-xl shadow-sm transition-all active:scale-[0.99]"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Adicionar • {formatCurrency(subtotal)}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};