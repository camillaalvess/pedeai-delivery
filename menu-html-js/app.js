const STORAGE_CART_KEY = '@pedeai_vanilla:cart';

const FALLBACK_PRODUCTS = [
  {
    id: 'ext-1',
    nome: 'X-Bacon Artesanal Duplo',
    descricao: 'Dois blends de 120g, queijo cheddar derretido, bacon crocante e maionese da casa.',
    preco: 32.90,
    categoria: 'Lanches',
    imagem: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    disponivel: true,
  },
  {
    id: 'ext-2',
    nome: 'Pizza Calabresa & Catupiry',
    descricao: 'Massa artesanal, molho pelati, mussarela, calabresa defumada e requeijão cremoso.',
    preco: 54.90,
    categoria: 'Pizzas',
    imagem: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    disponivel: true,
  },
];

const state = {
  products: [],
  selectedCategory: 'Todos',
  searchTerm: '',
  cart: loadCartFromStorage(),
};

// Elementos do DOM
const productsGrid = document.getElementById('products-grid');
const categoryFilters = document.getElementById('category-filters');
const searchInput = document.getElementById('search-input');
const btnClearSearch = document.getElementById('btn-clear-search');
const statusMessage = document.getElementById('status-message');

const cartDrawer = document.getElementById('cart-drawer');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartItemsContainer = document.getElementById('cart-items-container');
const headerCartBadge = document.getElementById('header-cart-badge');
const headerCartTotal = document.getElementById('header-cart-total');
const drawerCartTotal = document.getElementById('drawer-cart-total');
const toastContainer = document.getElementById('toast-container');

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveCartToStorage() {
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
}

function showToast(text) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = text;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

async function initApp() {
  try {
    const response = await fetch('./produtos.json');
    if (!response.ok) throw new Error('Falha ao carregar JSON local');
    state.products = await response.json();
  } catch {
    // Fallback caso seja aberto diretamente via protocolo file:// sem servidor HTTP
    state.products = FALLBACK_PRODUCTS;
  }

  renderCategories();
  renderProducts();
  renderCart();
  bindEvents();
}

function renderCategories() {
  const categories = ['Todos', ...new Set(state.products.map((p) => p.categoria))];
  categoryFilters.replaceChildren();

  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-btn ${state.selectedCategory === cat ? 'active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      state.selectedCategory = cat;
      renderCategories();
      renderProducts();
    });
    categoryFilters.appendChild(btn);
  });
}

function getFilteredProducts() {
  const term = state.searchTerm.trim().toLowerCase();
  return state.products.filter((product) => {
    const matchCategory =
      state.selectedCategory === 'Todos' || product.categoria === state.selectedCategory;
    const matchSearch =
      product.nome.toLowerCase().includes(term) ||
      product.descricao.toLowerCase().includes(term);
    return matchCategory && matchSearch;
  });
}

function renderProducts() {
  const filtered = getFilteredProducts();
  productsGrid.replaceChildren();

  if (filtered.length === 0) {
    statusMessage.classList.remove('hidden');
    statusMessage.replaceChildren();

    const title = document.createElement('h3');
    title.textContent = 'Nenhum item encontrado';

    const desc = document.createElement('p');
    desc.textContent = 'Tente buscar por outro termo ou limpe os filtros aplicados.';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn-add';
    resetBtn.textContent = 'Limpar filtros';
    resetBtn.addEventListener('click', () => {
      state.searchTerm = '';
      state.selectedCategory = 'Todos';
      searchInput.value = '';
      btnClearSearch.classList.add('hidden');
      renderCategories();
      renderProducts();
    });

    statusMessage.append(title, desc, resetBtn);
    return;
  }

  statusMessage.classList.add('hidden');

  filtered.forEach((product) => {
    const card = document.createElement('article');
    card.className = `product-card ${product.disponivel ? '' : 'unavailable'}`;

    const imgBox = document.createElement('div');
    imgBox.className = 'card-image-box';

    const img = document.createElement('img');
    img.src = product.imagem;
    img.alt = product.nome;
    img.loading = 'lazy';

    const badge = document.createElement('span');
    badge.className = 'card-category';
    badge.textContent = product.categoria;

    imgBox.append(img, badge);

    if (!product.disponivel) {
      const overlay = document.createElement('div');
      overlay.className = 'unavailable-badge';
      overlay.textContent = 'Indisponível';
      imgBox.appendChild(overlay);
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = product.nome;

    const desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = product.descricao;

    body.append(title, desc);

    const footer = document.createElement('div');
    footer.className = 'card-footer';

    const price = document.createElement('span');
    price.className = 'card-price';
    price.textContent = formatCurrency(product.preco);

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn-add';
    addBtn.disabled = !product.disponivel;
    addBtn.textContent = product.disponivel ? '+ Adicionar' : 'Esgotado';
    addBtn.addEventListener('click', () => addToCart(product));

    footer.append(price, addBtn);
    card.append(imgBox, body, footer);
    productsGrid.appendChild(card);
  });
}

function addToCart(product) {
  if (!product.disponivel) return;
  const existing = state.cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantidade += 1;
  } else {
    state.cart.push({
      id: product.id,
      nome: product.nome,
      preco: product.preco,
      quantidade: 1,
    });
  }
  saveCartToStorage();
  renderCart();
  showToast(`${product.nome} adicionado à sacola!`);
}

function updateCartItemQty(id, delta) {
  const index = state.cart.findIndex((item) => item.id === id);
  if (index === -1) return;

  state.cart[index].quantidade += delta;
  if (state.cart[index].quantidade <= 0) {
    state.cart.splice(index, 1);
  }
  saveCartToStorage();
  renderCart();
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantidade, 0);
  const totalPrice = state.cart.reduce((sum, item) => sum + item.preco * item.quantidade, 0);

  headerCartBadge.textContent = String(totalCount);
  headerCartTotal.textContent = formatCurrency(totalPrice);
  drawerCartTotal.textContent = formatCurrency(totalPrice);

  cartItemsContainer.replaceChildren();

  if (state.cart.length === 0) {
    const empty = document.createElement('p');
    empty.style.textAlign = 'center';
    empty.style.color = '#57534e';
    empty.style.marginTop = '40px';
    empty.textContent = 'Sua sacola está vazia. Adicione itens do cardápio!';
    cartItemsContainer.appendChild(empty);
    return;
  }

  state.cart.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const name = document.createElement('h4');
    name.textContent = item.nome;

    const sub = document.createElement('span');
    sub.textContent = `${item.quantidade}x ${formatCurrency(item.preco)} = ${formatCurrency(
      item.preco * item.quantidade
    )}`;

    info.append(name, sub);

    const controls = document.createElement('div');
    controls.className = 'qty-controls';

    const btnMinus = document.createElement('button');
    btnMinus.type = 'button';
    btnMinus.className = 'qty-btn';
    btnMinus.textContent = '-';
    btnMinus.setAttribute('aria-label', `Diminuir quantidade de ${item.nome}`);
    btnMinus.addEventListener('click', () => updateCartItemQty(item.id, -1));

    const qtyText = document.createElement('strong');
    qtyText.textContent = String(item.quantidade);

    const btnPlus = document.createElement('button');
    btnPlus.type = 'button';
    btnPlus.className = 'qty-btn';
    btnPlus.textContent = '+';
    btnPlus.setAttribute('aria-label', `Aumentar quantidade de ${item.nome}`);
    btnPlus.addEventListener('click', () => updateCartItemQty(item.id, 1));

    controls.append(btnMinus, qtyText, btnPlus);
    row.append(info, controls);
    cartItemsContainer.appendChild(row);
  });
}

function toggleCart(open) {
  cartDrawer.classList.toggle('open', open);
  cartBackdrop.classList.toggle('hidden', !open);
  cartDrawer.setAttribute('aria-hidden', String(!open));
  document.getElementById('btn-open-cart').setAttribute('aria-expanded', String(open));
}

function bindEvents() {
  searchInput.addEventListener('input', (e) => {
    state.searchTerm = e.target.value;
    btnClearSearch.classList.toggle('hidden', !state.searchTerm);
    renderProducts();
  });

  btnClearSearch.addEventListener('click', () => {
    state.searchTerm = '';
    searchInput.value = '';
    btnClearSearch.classList.add('hidden');
    renderProducts();
  });

  document.getElementById('btn-open-cart').addEventListener('click', () => toggleCart(true));
  document.getElementById('btn-close-cart').addEventListener('click', () => toggleCart(false));
  cartBackdrop.addEventListener('click', () => toggleCart(false));

  document.getElementById('btn-clear-cart').addEventListener('click', () => {
    state.cart = [];
    saveCartToStorage();
    renderCart();
    showToast('Sacola limpa.');
  });

  document.getElementById('btn-finish-order').addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('Adicione itens antes de finalizar.');
      return;
    }
    state.cart = [];
    saveCartToStorage();
    renderCart();
    toggleCart(false);
    showToast('Pedido simulado com sucesso! Obrigado por pedir no PedeAí.');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleCart(false);
  });
}

initApp();