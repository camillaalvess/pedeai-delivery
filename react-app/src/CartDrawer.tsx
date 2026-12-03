import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from './AppContext';
import { formatCurrency } from './formatters';
import { CustomerForm } from './CustomerForm';
import { apiService } from './api';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, onOrderSuccess }) => {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    activeCustomer,
    showToast,
    setLastOrderReceipt,
  } = useApp();

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [simulateApiError, setSimulateApiError] = useState(false);

  if (!isOpen) return null;

  const handleConfirmOrder = async () => {
    if (!activeCustomer) {
      showToast('error', 'Preencha seus dados de entrega antes de finalizar.');
      return;
    }

    try {
      setSubmitting(true);
      setCheckoutError(null);

      const createdOrder = await apiService.createPedido({
        cliente: activeCustomer,
        itens: cart.map((item) => ({
          produtoId: item.produto.id,
          quantidade: item.quantidade,
          observacao: item.observacao,
        })),
        simularErro: simulateApiError,
      });

      clearCart();
      setStep('cart');
      setLastOrderReceipt(createdOrder);
      showToast('success', `Pedido ${createdOrder.numeroPedido} confirmado!`);
      onClose();
      onOrderSuccess();
    } catch (err) {
      // RN-006: Preservar itens do carrinho e informar o problema
      setCheckoutError(
        err instanceof Error ? err.message : 'Erro inesperado ao finalizar o pedido.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
      className="fixed inset-0 z-50 flex justify-end bg-stone-900/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
      >
        {/* Topo */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                onClick={() => {
                  setStep('cart');
                  setCheckoutError(null);
                }}
                aria-label="Voltar para a sacola"
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="font-extrabold text-lg text-stone-900">
              {step === 'cart' ? 'Sua Sacola' : 'Finalizar Pedido'}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar sacola"
            className="p-2 rounded-full hover:bg-stone-100 text-stone-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-stone-900">Sua sacola está vazia</h3>
              <p className="text-sm text-stone-500">
                Explore o cardápio e adicione seus pratos favoritos para começar.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
              >
                Ver Cardápio
              </button>
            </div>
          ) : step === 'cart' ? (
            <>
              <ul className="space-y-3">
                {cart.map((item) => {
                  const subtotal = item.produto.preco * item.quantidade;
                  return (
                    <li
                      key={item.produto.id}
                      className="p-3.5 rounded-2xl border border-stone-200 bg-stone-50/60 flex gap-3"
                    >
                      <img
                        src={item.produto.imagem}
                        alt={item.produto.nome}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-stone-200"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-sm text-stone-900 truncate">
                            {item.produto.nome}
                          </h3>
                          <button
                            onClick={() => removeFromCart(item.produto.id)}
                            aria-label={`Remover ${item.produto.nome}`}
                            className="text-stone-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {item.observacao && (
                          <p className="text-xs text-stone-500 italic mt-0.5 line-clamp-1">
                            Obs: {item.observacao}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="font-bold text-sm text-stone-900">
                            {formatCurrency(subtotal)}
                          </span>

                          <div className="flex items-center bg-white border border-stone-300 rounded-lg">
                            <button
                              onClick={() =>
                                updateQuantity(item.produto.id, item.quantidade - 1)
                              }
                              aria-label="Diminuir quantidade"
                              className="p-1.5 text-stone-600 hover:bg-stone-100"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-bold">{item.quantidade}</span>
                            <button
                              onClick={() =>
                                updateQuantity(item.produto.id, item.quantidade + 1)
                              }
                              aria-label="Aumentar quantidade"
                              className="p-1.5 text-stone-600 hover:bg-stone-100"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="space-y-5">
              {/* Resumo de Entrega */}
              <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-600" /> Entregar para
                  </span>
                </div>

                {activeCustomer ? (
                  <div className="text-sm text-stone-700 space-y-0.5">
                    <p className="font-bold text-stone-900">{activeCustomer.nome}</p>
                    <p>{activeCustomer.telefone}</p>
                    <p>
                      {activeCustomer.endereco.rua}, {activeCustomer.endereco.numero} -{' '}
                      {activeCustomer.endereco.bairro}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                    Cadastre seus dados abaixo para continuar com o pedido.
                  </p>
                )}
              </div>

              {/* Formulário rápido caso não tenha cliente ou queira editar */}
              <details open={!activeCustomer} className="border border-stone-200 rounded-2xl p-4">
                <summary className="text-sm font-bold text-stone-800 cursor-pointer">
                  {activeCustomer ? 'Alterar cliente ou endereço' : 'Cadastrar dados de entrega'}
                </summary>
                <div className="mt-4">
                  <CustomerForm compact />
                </div>
              </details>

              {/* Resumo dos itens */}
              <div className="border border-stone-200 rounded-2xl p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Resumo do Pedido ({cart.length} {cart.length === 1 ? 'item' : 'itens'})
                </h3>
                <ul className="divide-y divide-stone-100 text-sm">
                  {cart.map((item) => (
                    <li key={item.produto.id} className="py-2 flex justify-between gap-2">
                      <span className="text-stone-700">
                        <strong>{item.quantidade}x</strong> {item.produto.nome}
                      </span>
                      <span className="font-semibold text-stone-900">
                        {formatCurrency(item.produto.preco * item.quantidade)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Checkbox opcional para testar falha de rede (RN-006) */}
              <label className="flex items-center gap-2 text-xs text-stone-500 bg-stone-100 p-2.5 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateApiError}
                  onChange={(e) => setSimulateApiError(e.target.checked)}
                  className="rounded text-brand-600"
                />
                <span>Simular falha na API ao confirmar (teste RN-006)</span>
              </label>

              {checkoutError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rodapé fixo com Totais */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-stone-200 bg-white space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal</span>
                <span>{formatCurrency(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Taxa de entrega</span>
                <span>Grátis</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-stone-900 pt-1 border-t border-stone-100">
                <span>Total</span>
                <span>{formatCurrency(cartTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-5 rounded-xl shadow-sm transition-all"
              >
                <span>Continuar para Entrega</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleConfirmOrder}
                disabled={submitting || !activeCustomer}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3.5 px-5 rounded-xl shadow-sm transition-all"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{submitting ? 'Enviando pedido...' : 'Confirmar Pedido'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};