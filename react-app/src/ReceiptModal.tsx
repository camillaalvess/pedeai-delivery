import React, { useEffect } from 'react';
import { X, Printer, CheckCircle2, MapPin, User, Calendar } from 'lucide-react';
import type { Order } from './types';
import { formatCurrency, formatDateTime } from './formatters';

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

const STATUS_LABELS: Record<Order['status'], { label: string; color: string }> = {
  RECEBIDO: { label: 'Pedido Recebido', color: 'bg-blue-100 text-blue-800' },
  EM_PREPARO: { label: 'Em Preparo', color: 'bg-amber-100 text-amber-800' },
  SAIU_PARA_ENTREGA: { label: 'Saiu para Entrega', color: 'bg-purple-100 text-purple-800' },
  CONCLUIDO: { label: 'Entregue', color: 'bg-emerald-100 text-emerald-800' },
};

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ order, onClose }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!order) return null;

  const statusInfo = STATUS_LABELS[order.status];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/65 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="printable-receipt"
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-auto"
      >
        {/* Cabeçalho do Comprovante */}
        <div className="bg-stone-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <h2 id="receipt-title" className="font-extrabold text-base">
                Comprovante do Pedido
              </h2>
              <p className="text-xs text-stone-400">PedeAí Delivery • Via do Cliente</p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Fechar comprovante"
            className="p-1.5 rounded-lg hover:bg-white/10 text-stone-300 no-print"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo estilo Cupom */}
        <div className="p-5 space-y-4 text-sm">
          <div className="flex items-center justify-between pb-3 border-b border-dashed border-stone-300">
            <div>
              <span className="text-xs text-stone-500 block">Número do Pedido</span>
              <span className="font-extrabold text-lg text-stone-900">{order.numeroPedido}</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>

          <div className="space-y-2 text-xs text-stone-600 pb-3 border-b border-dashed border-stone-300">
            <p className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-stone-400 shrink-0" />
              <span>
                <strong>Data/Hora:</strong> {formatDateTime(order.dataHora)}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <User className="w-4 h-4 text-stone-400 shrink-0" />
              <span>
                <strong>Cliente:</strong> {order.cliente.nome} ({order.cliente.telefone})
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
              <span>
                <strong>Entrega:</strong> {order.cliente.endereco.rua}, {order.cliente.endereco.numero} -{' '}
                {order.cliente.endereco.bairro}
                {order.cliente.endereco.complemento ? ` (${order.cliente.endereco.complemento})` : ''}
              </span>
            </p>
          </div>

          {/* Lista de Itens */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Itens do Pedido
            </h3>
            <ul className="space-y-2">
              {order.itens.map((item, index) => (
                <li key={`${item.produtoId}-${index}`} className="flex justify-between gap-2">
                  <div>
                    <p className="font-medium text-stone-800">
                      {item.quantidade}x {item.nome}
                    </p>
                    <p className="text-xs text-stone-400">
                      Unitário: {formatCurrency(item.precoUnitario)}
                    </p>
                    {item.observacao && (
                      <p className="text-xs text-stone-500 italic">Obs: {item.observacao}</p>
                    )}
                  </div>
                  <span className="font-bold text-stone-900 shrink-0">
                    {formatCurrency(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Total */}
          <div className="pt-3 border-t border-dashed border-stone-300 flex items-center justify-between text-base">
            <span className="font-bold text-stone-700">Total Pago / A Pagar</span>
            <span className="font-extrabold text-xl text-brand-600">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>

        {/* Rodapé com botão de impressão (Diferencial RF-08) */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex gap-3 no-print">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Comprovante</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 font-semibold text-sm transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};