import React from 'react';
import { Plus, Heart, Flame } from 'lucide-react';
import type { Product } from './types';
import { formatCurrency } from './formatters';
import { useApp } from './AppContext';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { addToCart, favorites, toggleFavorite } = useApp();
  const isFavorite = favorites.includes(product.id);
  const isAvailable = product.disponivel && product.estoque > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(product)}
      tabIndex={0}
      role="button"
      aria-label={`Ver detalhes de ${product.nome}`}
      className={`group bg-white rounded-2xl border border-stone-200 overflow-hidden flex flex-row sm:flex-col justify-between transition-all hover:shadow-md hover:border-brand-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 cursor-pointer ${
        !isAvailable ? 'opacity-70' : ''
      }`}
    >
      {/* Lado Esquerdo no Mobile / Parte Inferior no Desktop: Textos e Preço */}
      <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between min-w-0 sm:order-2">
        <div>
          {/* Badges compactas */}
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
              {product.categoria}
            </span>
            {product.maisPedido && isAvailable && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                <Flame className="w-3 h-3 text-amber-600" /> Mais pedido
              </span>
            )}
          </div>

          <h3 className="font-bold text-sm sm:text-base text-stone-900 group-hover:text-brand-600 transition-colors line-clamp-1">
            {product.nome}
          </h3>

          <p className="text-xs sm:text-sm text-stone-500 mt-1 line-clamp-2 leading-snug">
            {product.descricao}
          </p>
        </div>

        {/* Preço + Botão Desktop */}
        <div className="mt-3 pt-2 sm:border-t sm:border-stone-100 flex items-center justify-between gap-2">
          <div>
            <span className="hidden sm:block text-[11px] text-stone-400">Preço</span>
            <span className="font-extrabold text-sm sm:text-lg text-stone-900">
              {formatCurrency(product.preco)}
            </span>
          </div>

          {/* Botão completo visível no Tablet/Desktop */}
          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleQuickAdd}
            aria-label={`Adicionar ${product.nome} à sacola`}
            className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
              isAvailable
                ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm active:scale-95'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar</span>
          </button>
        </div>
      </div>

      {/* Lado Direito no Mobile (Foto quadrada compacta) / Topo no Desktop */}
      <div className="relative w-28 h-28 sm:w-full sm:h-44 m-3 sm:m-0 rounded-xl sm:rounded-none bg-stone-100 overflow-hidden shrink-0 sm:order-1 self-center">
        <img
          src={product.imagem}
          alt={product.nome}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            !isAvailable ? 'grayscale' : ''
          }`}
        />

        {/* Botão Favoritar */}
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-full bg-white/90 hover:bg-white text-stone-700 shadow-sm transition-transform active:scale-90"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
              isFavorite ? 'fill-red-500 text-red-500' : 'text-stone-600'
            }`}
          />
        </button>

        {/* Botão "+" flutuante estilo iFood exclusivo para Mobile */}
        {isAvailable && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Adicionar ${product.nome} à sacola`}
            className="sm:hidden absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-brand-600 text-white shadow-md flex items-center justify-center active:scale-90"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        )}

        {/* Overlay Indisponível */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-stone-900/65 flex items-center justify-center p-2 text-center">
            <span className="px-2 py-1 rounded-md bg-red-600 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow">
              Esgotado
            </span>
          </div>
        )}
      </div>
    </article>
  );
};