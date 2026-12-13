import { Heart, Scale, ShoppingBag } from 'lucide-react';
import type { Product } from '../../data/products';
import { useStore } from '../../state/StoreContext';
export function ProductActions({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { cart, favorites, compare, addToCart, toggleFavorite, toggleCompare } = useStore();
  const inCart = cart.some((item) => item.productId === product.id);
  const favorite = favorites.includes(product.id);
  const compared = compare.includes(product.id);
  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" onClick={() => addToCart(product)} className={`button-primary ${compact ? '!gap-1.5 !px-2.5 !py-2 !text-[10px]' : '!px-4 !py-3'}`} data-testid={`button-add-cart-${product.id}`} aria-label={`Добавить ${product.name} в корзину`}><ShoppingBag size={compact ? 13 : 15} />{inCart ? (compact ? 'Ещё' : 'Ещё в корзину') : 'В корзину'}</button>
    <button type="button" onClick={() => toggleFavorite(product)} className={`icon-button ${compact ? '!h-8 !w-8' : '!h-10 !w-10'}`} aria-label={favorite ? 'Убрать из избранного' : 'В избранное'} aria-pressed={favorite} data-testid={`button-favorite-${product.id}`}><Heart size={compact ? 15 : 17} fill={favorite ? 'currentColor' : 'none'} /></button>
    <button type="button" onClick={() => toggleCompare(product)} className={`icon-button ${compact ? '!h-8 !w-8' : '!h-10 !w-10'}`} aria-label={compared ? 'Убрать из сравнения' : 'Сравнить'} aria-pressed={compared} data-testid={`button-compare-${product.id}`}><Scale size={compact ? 15 : 17} /></button>
  </div>;
}
