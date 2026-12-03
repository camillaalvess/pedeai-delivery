import { INITIAL_PRODUCTS } from './mockData';
import type { Customer, Order, OrderItemSnapshot, Product } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const USE_MOCK = !API_BASE_URL;

const STORAGE_KEYS = {
  CUSTOMERS: '@pedeai:customers',
  ORDERS: '@pedeai:orders',
  PRODUCTS: '@pedeai:products',
};

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

function getStoredData<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const apiService = {
  async getProdutos(): Promise<Product[]> {
    if (!USE_MOCK) {
      const response = await fetch(`${API_BASE_URL}/api/produtos`);
      if (!response.ok) throw new Error('Falha ao carregar o cardápio.');
      return response.json();
    }

    await delay(450);
    const products = getStoredData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    }
    return products;
  },

  async getClientes(): Promise<Customer[]> {
    if (!USE_MOCK) {
      const response = await fetch(`${API_BASE_URL}/api/clientes`);
      if (!response.ok) throw new Error('Erro ao buscar clientes.');
      return response.json();
    }

    await delay(300);
    return getStoredData<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
  },

  async saveCliente(payload: Omit<Customer, 'id'> & { id?: string }): Promise<Customer> {
    if (!USE_MOCK) {
      const method = payload.id ? 'PUT' : 'POST';
      const url = payload.id
        ? `${API_BASE_URL}/api/clientes/${payload.id}`
        : `${API_BASE_URL}/api/clientes`;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Não foi possível salvar os dados do cliente.');
      return response.json();
    }

    await delay(400);
    const customers = getStoredData<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);

    if (payload.id) {
      const updatedCustomer: Customer = { ...payload, id: payload.id };
      const updatedList = customers.map((c) => (c.id === payload.id ? updatedCustomer : c));
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(updatedList));
      return updatedCustomer;
    }

    const newCustomer: Customer = {
      ...payload,
      id: `cli-${Date.now()}`,
    };
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify([newCustomer, ...customers]));
    return newCustomer;
  },

  async getPedidos(): Promise<Order[]> {
    if (!USE_MOCK) {
      const response = await fetch(`${API_BASE_URL}/api/pedidos`);
      if (!response.ok) throw new Error('Erro ao carregar histórico de pedidos.');
      return response.json();
    }

    await delay(450);
    return getStoredData<Order[]>(STORAGE_KEYS.ORDERS, []);
  },

  async createPedido(payload: {
    cliente: Customer;
    itens: { produtoId: string; quantidade: number; observacao?: string }[];
    simularErro?: boolean;
  }): Promise<Order> {
    if (!USE_MOCK) {
      const response = await fetch(`${API_BASE_URL}/api/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'Erro ao processar o pedido no servidor.');
      }
      return response.json();
    }

    await delay(700);

    if (payload.simularErro) {
      throw new Error('Falha de comunicação com o servidor. Seus itens foram preservados no carrinho.');
    }

    const products = getStoredData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const snapshotItems: OrderItemSnapshot[] = [];
    let totalCalculado = 0;

    for (const item of payload.itens) {
      if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
        throw new Error('Quantidade inválida detectada em um dos itens.');
      }

      const productDb = products.find((p) => p.id === item.produtoId);
      if (!productDb) {
        throw new Error('Produto não encontrado no catálogo.');
      }
      if (!productDb.disponivel || productDb.estoque < item.quantidade) {
        throw new Error(`O item "${productDb.nome}" está indisponível ou sem estoque suficiente.`);
      }

      const subtotal = Number((productDb.preco * item.quantidade).toFixed(2));
      totalCalculado = Number((totalCalculado + subtotal).toFixed(2));

      snapshotItems.push({
        produtoId: productDb.id,
        nome: productDb.nome,
        precoUnitario: productDb.preco,
        quantidade: item.quantidade,
        subtotal,
        observacao: item.observacao,
      });
    }

    const updatedProducts = products.map((p) => {
      const bought = payload.itens.find((i) => i.produtoId === p.id);
      if (!bought) return p;
      const novoEstoque = Math.max(0, p.estoque - bought.quantidade);
      return {
        ...p,
        estoque: novoEstoque,
        disponivel: novoEstoque > 0,
      };
    });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedProducts));

    const existingOrders = getStoredData<Order[]>(STORAGE_KEYS.ORDERS, []);
    const orderNumber = `#PED-${1001 + existingOrders.length}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      numeroPedido: orderNumber,
      dataHora: new Date().toISOString(),
      cliente: payload.cliente,
      itens: snapshotItems,
      total: totalCalculado,
      status: 'RECEBIDO',
    };

    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([newOrder, ...existingOrders]));
    return newOrder;
  },
};