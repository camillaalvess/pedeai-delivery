import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, RotateCcw, AlertCircle, Heart, Flame, Sparkles } from 'lucide-react';
import type { Category, Product } from './types';
import { apiService } from './api';
import { ProductCard } from './ProductCard';
import { ProductModal } from './ProductModal';
import { useApp } from './AppContext';

const CATEGORIES: { label: 'Todos' | Category; emoji: string; bg: string }[] = [
  { label: 'Todos', emoji: '🍽️', bg: 'bg-red-50' },
  { label: 'Lanches', emoji: '🍔', bg: 'bg-amber-50' },
  { label: 'Pizzas', emoji: '🍕', bg: 'bg-orange-50' },
  { label: 'Japonesa', emoji: '🍣', bg: 'bg-rose-50' },
  { label: 'Brasileira', emoji: '🍛', bg: 'bg-yellow-50' },
  { label: 'Doces & Açaí', emoji: '🍧', bg: 'bg-purple-50' },
  { label: 'Bebidas', emoji: '🥤', bg: 'bg-sky-50' },
];

export const MenuPage: React.FC = () => {
  const { favorites } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | Category>('Todos');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getProdutos();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar o cardápio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Todos' || product.categoria === selectedCategory;
      const matchesSearch =
        product.nome.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        product.descricao.toLowerCase().includes(searchTerm.toLowerCase().trim());
      const matchesFavorite = !onlyFavorites || favorites.includes(product.id);

      return matchesCategory && matchesSearch && matchesFavorite;
    });
  }, [products, selectedCategory, searchTerm, onlyFavorites, favorites]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('Todos');
    setOnlyFavorites(false);
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' || selectedCategory !== 'Todos' || onlyFavorites;

  return (
    <section aria-label="Cardápio do estabelecimento" className="space-y-5">
      {/* Barra de Busca + Favoritos */}
      <div className="flex gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="menu-search" className="sr-only">
            Buscar no cardápio
          </label>
          <input
            id="menu-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar no PedeAí..."
            className="w-full pl-10 pr-9 py-2.5 sm:py-3 rounded-2xl bg-white border border-stone-200 text-sm shadow-2xs focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOnlyFavorites((prev) => !prev)}
          aria-label="Filtrar favoritos"
          className={`px-3.5 py-2.5 rounded-2xl text-sm font-semibold border flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
            onlyFavorites
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <Heart className={`w-4 h-4 ${onlyFavorites ? 'fill-red-500 text-red-500' : ''}`} />
          <span className="hidden sm:inline">Favoritos</span>
          <span className="text-xs font-bold">({favorites.length})</span>
        </button>
      </div>

      {/* Ícones de Categorias estilo iFood */}
      <div
        role="tablist"
        aria-label="Categorias do cardápio"
        className="flex items-start gap-3 overflow-x-auto pb-1"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category.label;
          return (
            <button
              key={category.label}
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category.label)}
              className="flex flex-col items-center gap-1.5 min-w-[72px] sm:min-w-[84px] group focus:outline-none"
            >
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl transition-all border ${
                  active
                    ? 'bg-brand-600 border-brand-600 shadow-sm scale-105'
                    : `${category.bg} border-stone-200/80 group-hover:border-brand-300`
                }`}
              >
                <span>{category.emoji}</span>
              </div>
              <span
                className={`text-xs font-semibold text-center leading-tight ${
                  active ? 'text-brand-600 font-bold' : 'text-stone-700'
                }`}
              >
                {category.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Banner Promocional compacto estilo iFood */}
      {!hasActiveFilters && (
        <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-rose-700 text-white p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3" /> Entrega Grátis
            </span>
            <h2 className="font-extrabold text-base sm:text-xl leading-tight">
              Sabores variados em um só pedido
            </h2>
            <p className="text-xs sm:text-sm text-white/90">
              Lanches, pizzas, culinária japonesa e pratos executivos quentinhos.
            </p>
          </div>
          <span className="text-4xl sm:text-5xl select-none" aria-hidden="true">
            🛵
          </span>
        </div>
      )}

      {/* Loading Skeletons (adaptados mobile/desktop) */}
      {loading && (
        <div
          aria-busy="true"
          aria-label="Carregando produtos"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-stone-200 p-3.5 flex sm:flex-col justify-between gap-3 animate-pulse"
            >
              <div className="flex-1 space-y-2.5 sm:order-2">
                <div className="h-4 bg-stone-200 rounded w-3/4" />
                <div className="h-3 bg-stone-200 rounded w-full" />
                <div className="h-5 bg-stone-200 rounded w-20 mt-2" />
              </div>
              <div className="w-24 h-24 sm:w-full sm:h-40 bg-stone-200 rounded-xl shrink-0 sm:order-1" />
            </div>
          ))}
        </div>
      )}

      {/* Erro */}
      {!loading && error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-md mx-auto space-y-3"
        >
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h3 className="font-bold text-stone-900">Não foi possível carregar o cardápio</h3>
          <p className="text-sm text-stone-600">{error}</p>
          <button
            onClick={loadProducts}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Tentar novamente
          </button>
        </div>
      )}

      {/* Estado Vazio */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-stone-900">Nenhum prato encontrado</h3>
          <p className="text-sm text-stone-500">
            Não encontramos itens para os filtros aplicados. Tente buscar outro termo ou limpe os filtros.
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {/* Lista de Produtos */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-stone-900">
              <Flame className="w-4 h-4 text-brand-600" />
              <span>
                {selectedCategory === 'Todos' ? 'Cardápio Completo' : selectedCategory} (
                {filteredProducts.length})
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        </div>
      )}

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </section>
  );
};