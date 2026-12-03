import React, { useState } from 'react';
import { UtensilsCrossed, ClipboardList, User } from 'lucide-react';
import { AppProvider, useApp } from './AppContext';
import { Header, type ActiveTab } from './Header';
import { MenuPage } from './MenuPage';
import { OrdersPage } from './OrdersPage';
import { CustomerForm } from './CustomerForm';
import { CartDrawer } from './CartDrawer';
import { ReceiptModal } from './ReceiptModal';
import { ToastContainer } from './ToastContainer';

const AppContent: React.FC = () => {
  const { lastOrderReceipt, setLastOrderReceipt, activeCustomer } = useApp();
  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-8">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {activeTab === 'menu' && <MenuPage />}
        {activeTab === 'orders' && <OrdersPage onGoToMenu={() => setActiveTab('menu')} />}
        {activeTab === 'profile' && <CustomerForm onSuccess={() => setActiveTab('menu')} />}
      </main>

      {/* Navegação Inferior Fixa no Mobile (UX-05 Mobile-First) */}
      <nav
        aria-label="Navegação inferior mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200 flex items-center justify-around h-16 px-2 no-print"
      >
        <button
          onClick={() => setActiveTab('menu')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
            activeTab === 'menu' ? 'text-brand-600' : 'text-stone-500'
          }`}
        >
          <UtensilsCrossed className="w-5 h-5 mb-0.5" />
          <span>Cardápio</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
            activeTab === 'orders' ? 'text-brand-600' : 'text-stone-500'
          }`}
        >
          <ClipboardList className="w-5 h-5 mb-0.5" />
          <span>Pedidos</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center flex-1 py-1 text-xs font-semibold ${
            activeTab === 'profile' ? 'text-brand-600' : 'text-stone-500'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>{activeCustomer ? activeCustomer.nome.split(' ')[0] : 'Perfil'}</span>
        </button>
      </nav>

      {/* Drawer do Carrinho + Checkout */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderSuccess={() => setActiveTab('orders')}
      />

      {/* Comprovante automático logo após finalizar pedido */}
      <ReceiptModal order={lastOrderReceipt} onClose={() => setLastOrderReceipt(null)} />

      {/* Notificações Toast */}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;