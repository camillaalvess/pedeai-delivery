export type Category =
  | 'Lanches'
  | 'Pizzas'
  | 'Japonesa'
  | 'Brasileira'
  | 'Doces & Açaí'
  | 'Bebidas';

export interface Product {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: Category;
  imagem: string;
  disponivel: boolean;
  estoque: number;
  maisPedido?: boolean;
}

export interface Customer {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  endereco: {
    rua: string;
    numero: string;
    bairro: string;
    complemento?: string;
    referencia?: string;
  };
}

export interface CartItem {
  produto: Product;
  quantidade: number;
  observacao?: string;
}

export interface OrderItemSnapshot {
  produtoId: string;
  nome: string;
  precoUnitario: number;
  quantidade: number;
  subtotal: number;
  observacao?: string;
}

export type OrderStatus = 'RECEBIDO' | 'EM_PREPARO' | 'SAIU_PARA_ENTREGA' | 'CONCLUIDO';

export interface Order {
  id: string;
  numeroPedido: string;
  dataHora: string;
  cliente: Customer;
  itens: OrderItemSnapshot[];
  total: number;
  status: OrderStatus;
}