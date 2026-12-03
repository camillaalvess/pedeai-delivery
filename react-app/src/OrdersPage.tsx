import React, { useState, useEffect } from 'react';
import { ClipboardList, Receipt, RotateCcw, AlertCircle, ShoppingBag } from 'lucide-react';
import type { Order } from './types';
import { apiService } from './api';
import { formatCurrency, formatDateTime } from './formatters';
import { ReceiptModal } from './ReceiptModal';

interface OrdersPageProps {
  onGoToMenu: () => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ onGoToMenu }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getPedidos();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar pedidos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <section aria-label="Histórico de pedidos" className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-brand-600" />
            Meus Pedidos
          </h1>
          <p className="text-sm text-stone-500">
            Acompanhe seu histórico e acesse os comprovantes a qualquer momento.
          </p>
        </div>
      </div>

      {loading && (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white p-5 rounded-2xl border border-stone-200 animate-pulse space-y-3"
            >
              <div className="h-5 bg-stone-200 rounded w-1/3" />
              <div className="h-4 bg-stone-200 rounded w-1/2" />
              <div className="h-8 bg-stone-200 rounded w-36" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-3"
        >
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm font-medium text-red-800">{error}</p>
          <button
            onClick={loadOrders}
            className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" /> Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-900">Você ainda não fez nenhum pedido</h3>
          <p className="text-sm text-stone-500">
            Assim que você finalizar um pedido, ele aparecerá aqui com todos os detalhes.
          </p>
          <button
            onClick={onGoToMenu}
            className="mt-2 inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            Explorar Cardápio
          </button>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-brand-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-extrabold text-base text-stone-900">
                    {order.numeroPedido}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-stone-500">{formatDateTime(order.dataHora)}</p>
                <p className="text-sm text-stone-700 line-clamp-1 pt-1">
                  {order.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(', ')}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                <span className="font-extrabold text-lg text-stone-900">
                  {formatCurrency(order.total)}
                </span>
                <button
                  onClick={() => setSelectedOrder(order)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-brand-50 text-stone-800 hover:text-brand-700 text-xs font-bold transition-colors"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Abrir Comprovante</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ReceiptModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </section>
  );
};