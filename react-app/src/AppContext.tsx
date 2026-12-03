import React, { createContext, useContext, useState, useEffect } from 'react';
import type { CartItem, Customer, Order, Product } from './types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextData {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, quantidade?: number, observacao?: string) => void;
  updateQuantity: (productId: string, newQty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  activeCustomer: Customer | null;
  setActiveCustomer: (customer: Customer | null) => void;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  toasts: ToastMessage[];
  showToast: (type: ToastMessage['type'], text: string) => void;
  removeToast: (id: string) => void;
  lastOrderReceipt: Order | null;
  setLastOrderReceipt: (order: Order | null) => void;
}

const AppContext = createContext<AppContextData>({} as AppContextData);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('@pedeai:cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(() => {
    const saved = localStorage.getItem('@pedeai:active_customer');
    return saved ? JSON.parse(saved) : null;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('@pedeai:favorites');
    return saved ? JSON.parse(saved) : [];
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastOrderReceipt, setLastOrderReceipt] = useState<Order | null>(null);

  useEffect(() => {
    localStorage.setItem('@pedeai:cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (activeCustomer) {
      localStorage.setItem('@pedeai:active_customer', JSON.stringify(activeCustomer));
    }
  }, [activeCustomer]);

  useEffect(() => {
    localStorage.setItem('@pedeai:favorites', JSON.stringify(favorites));
  }, [favorites]);

  const showToast = (type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToCart = (product: Product, quantidade = 1, observacao = '') => {
    if (!product.disponivel || product.estoque <= 0) {
      showToast('error', 'Este item está indisponível no momento.');
      return;
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      showToast('error', 'Selecione uma quantidade válida.');
      return;
    }

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.produto.id === product.id);

      if (existingIndex > -1) {
        const currentQty = prev[existingIndex].quantidade;
        const nextQty = currentQty + quantidade;

        if (nextQty > product.estoque) {
          showToast('error', `Limite de estoque atingido (${product.estoque} un. disponíveis).`);
          return prev;
        }

        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantidade: nextQty,
          observacao: observacao || updated[existingIndex].observacao,
        };
        showToast('success', `${product.nome} atualizado na sacola!`);
        return updated;
      }

      if (quantidade > product.estoque) {
        showToast('error', `Apenas ${product.estoque} unidades disponíveis.`);
        return prev;
      }

      showToast('success', `${product.nome} adicionado à sacola!`);
      return [...prev, { produto: product, quantidade, observacao }];
    });
  };

  const updateQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (item.produto.id !== productId) return item;
        if (newQty > item.produto.estoque) {
          showToast('error', `Estoque máximo: ${item.produto.estoque} unidades.`);
          return item;
        }
        return { ...item, quantidade: newQty };
      })
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.produto.id !== productId));
    showToast('info', 'Item removido da sacola.');
  };

  const clearCart = () => setCart([]);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantidade, 0);
  const cartTotal = Number(
    cart.reduce((acc, item) => acc + item.produto.preco * item.quantidade, 0).toFixed(2)
  );

  return (
    <AppContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        activeCustomer,
        setActiveCustomer,
        favorites,
        toggleFavorite,
        toasts,
        showToast,
        removeToast,
        lastOrderReceipt,
        setLastOrderReceipt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);