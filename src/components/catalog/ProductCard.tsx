import { ArrowUpRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../../data/products';
import { ProductActions } from './ProductActions';

const rubles = new Intl.NumberFormat('ru-RU');

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pieces = text.split(new RegExp(`(${escaped})`, 'ig'));
  return <>{pieces.map((piece, index) => piece.toLowerCase() === query.trim().toLowerCase()
    ? <mark className="catalog-highlight" key={`${piece}-${index}`}>{piece}</mark>
    : <span key={`${piece}-${index}`}>{piece}</span>)}</>;
}

export function ProductCard({ product, query = '' }: { product: Product; query?: string }) {
  return <article className="product-card" data-testid={`card-product-${product.id}`}>
    <Link to={`/product/${product.id}`} className="product-card__image-link" aria-label={`Открыть ${product.name}`}>
      <div className="product-card__image-wrap">
        <img src={product.image} alt={product.name} className="product-card__image" loading="lazy" />
        {product.isAvailableToday && <span className="product-today">Сегодня</span>}
        <span className="product-card__arrow"><ArrowUpRight size={17} /></span>
      </div>
    </Link>
    <div className="product-card__body">
      <div className="product-card__meta"><span>{product.category}</span><span><Highlight text={product.brand} query={query} /></span></div>
      <Link to={`/product/${product.id}`} className="product-card__title" data-testid={`link-product-${product.id}`}>
        <Highlight text={product.name} query={query} />
      </Link>
      <p className="product-card__description">{product.shortDescription}</p>
      <div className="product-card__rating"><Star size={14} fill="currentColor" /><strong>{product.rating.toFixed(1)}</strong><span>({product.reviewCount})</span></div>
      <div className="product-card__bottom">
        <div className="product-card__price">
          {product.oldPrice && <del>{rubles.format(product.oldPrice)} ₽</del>}
          <strong>{rubles.format(product.price)} ₽</strong>
        </div>
        <span className={`stock-dot ${product.stock > 0 ? 'is-in-stock' : 'is-out-of-stock'}`}><i />{product.stock > 0 ? 'В наличии' : 'Под заказ'}</span>
      </div>
      <div className="mt-3"><ProductActions product={product} compact /></div>
    </div>
  </article>;
}
