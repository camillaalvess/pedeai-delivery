import React from 'react';
import {
  ShoppingBag,
  ClipboardList,
  User,
  UtensilsCrossed,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import { useApp } from './AppContext';
import { formatCurrency } from './formatters';

export type ActiveTab = 'menu' | 'orders' | 'profile';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onOpenCart }) => {
  const { cartCount, cartTotal, activeCustomer } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-stone-200 shadow-sm no-print">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => setActiveTab('menu')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-stone-900">
                Pede<span className="text-brand-600">Aí</span>
              </span>
              <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Aberto
              </span>
            </div>
            <p className="text-xs text-stone-500 hidden sm:block">Tudo o que você quiser pedir</p>
          </div>
        </button>

        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-1">
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === 'menu'
                ? 'bg-brand-50 text-brand-700'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            Cardápio
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'orders'
                ? 'bg-brand-50 text-brand-700'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Meus Pedidos
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'profile'
                ? 'bg-brand-50 text-brand-700'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <User className="w-4 h-4" />
            {activeCustomer ? activeCustomer.nome.split(' ')[0] : 'Identificação'}
          </button>
        </nav>

        <button
          onClick={onOpenCart}
          aria-label={`Abrir sacola com ${cartCount} itens`}
          className="flex items-center gap-3 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white px-3.5 py-2 rounded-xl font-semibold text-sm shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-600"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-stone-900 text-white text-[11px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="hidden sm:inline">Sacola</span>
          {cartCount > 0 && (
            <span className="border-l border-brand-400 pl-2.5 font-bold">
              {formatCurrency(cartTotal)}
            </span>
          )}
        </button>
      </div>

      {/* Sub-barra limpa apenas com Endereço Ativo */}
      <div className="bg-stone-50 border-t border-stone-200/70 px-4 py-2 text-xs text-stone-600">
        <div className="max-w-6xl mx-auto flex items-center">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-1.5 text-left font-semibold text-stone-800 hover:text-brand-600 transition-colors truncate"
          >
            <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
            <span className="truncate">
              {activeCustomer
                ? `${activeCustomer.endereco.rua}, ${activeCustomer.endereco.numero} - ${activeCustomer.endereco.bairro}`
                : 'Informar endereço de entrega'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-brand-600 shrink-0" />
          </button>
        </div>
      </div>
    </header>
  );
};