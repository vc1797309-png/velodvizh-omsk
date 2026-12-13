import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, PackageCheck, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/catalog/Breadcrumbs';
import { ProductCard } from '../components/catalog/ProductCard';
import { products } from '../data/products';
import '../styles/catalog.css';
import { ProductActions } from '../components/catalog/ProductActions';
import { Seo } from '../components/Seo';

const rubles = new Intl.NumberFormat('ru-RU');
const featured = new Set(['shimano-hg601', 'shimano-hg700', 'shimano-mt200', 'token-c45-wheel', 'maxxis-rekon', 'fsa-sl-k-frame']);

export default function Product() {
  const { id } = useParams();
  const product = products.find((item) => item.id === id);
  const [activeImage, setActiveImage] = useState(0);
  if (!product) return <main className="product-page"><Seo title={`Товар не найден — ВелоДвиж Омск`} description="Эта деталь отсутствует в каталоге. Посмотрите доступные велосипедные компоненты ВелоДвиж Омск."/><div className="page-wrap">
    <Breadcrumbs items={[{ label: 'Каталог', to: '/catalog' }, { label: 'Деталь не найдена' }]} />
    <section className="product-not-found"><div className="not-found-mark">ВД</div><p className="eyebrow">404 · Каталог</p><h1 className="display-heading">Такой детали<br />не нашлось.</h1><p>Возможно, ссылка устарела или товар был снят с витрины.</p><Link to="/catalog" className="button-primary"><ArrowLeft size={16} /> Вернуться в каталог</Link></section>
  </div></main>;
  const gallery = product.gallery || [product.image];
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);
  const isFeatured = featured.has(product.id);
  const specs = { ...product.specs, 'Вес': product.weight, 'Материал': product.material };
  const schema = { '@context':'https://schema.org', '@type':'Product', name:product.name, description:product.description, image:product.image, brand:{'@type':'Brand',name:product.brand}, offers:{'@type':'Offer',price:product.price,priceCurrency:'RUB',availability:product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'}, aggregateRating:{'@type':'AggregateRating',ratingValue:product.rating,reviewCount:product.reviewCount} };
  return <main className="product-page">
    <Seo title={`${product.name} — купить в Омске | ВелоДвиж`} description={`${product.shortDescription} ${product.brand}, рейтинг ${product.rating.toFixed(1)}. Характеристики и наличие в каталоге ВелоДвиж Омск.`} schema={schema}/>
    <div className="page-wrap">
      <Breadcrumbs items={[{ label: 'Каталог', to: '/catalog' }, { label: product.category, to: `/catalog?category=${encodeURIComponent(product.category)}` }, { label: product.name }]} />
      <div className="product-detail">
        <section className="product-gallery">
          <div className="product-main-photo">
            <img src={gallery[activeImage]} alt={product.name} data-testid={`img-product-${product.id}`} />
            {product.isAvailableToday && <span className="product-today">Сегодня</span>}
            <span className="photo-index">{String(activeImage + 1).padStart(2, '0')} <i>/</i> {String(isFeatured ? 3 : 3).padStart(2, '0')}</span>
          </div>
          <div className="gallery-thumbs">
            {gallery.map((image, index) => <button type="button" className={`gallery-thumb ${activeImage === index ? 'is-active' : ''}`} key={image} onClick={() => setActiveImage(index)} aria-label={`Ракурс ${index + 1}`}><img src={image} alt="" /></button>)}
            {!isFeatured && [1,2].map((index) => <div className="gallery-thumb gallery-thumb--empty" key={index} aria-label="Дополнительный ракурс недоступен"><span>Ракурс<br />скоро</span></div>)}
          </div>
        </section>
        <section className="product-summary">
          <div className="product-summary__brand"><span className="brand-mark">{product.brand.slice(0, 1)}</span><span>{product.brand}</span><span className="product-category-pill">{product.category}</span></div>
          <h1 className="display-heading">{product.name}</h1>
          <div className="detail-rating"><span><Star size={15} fill="currentColor" /> {product.rating.toFixed(1)}</span><span>{product.reviewCount} отзывов</span><span className="rating-divider" /><span>Код: {product.id.toUpperCase()}</span></div>
          <p className="product-full-description">{product.description}</p>
          <div className="detail-price-row">
            <div>{product.oldPrice && <del>{rubles.format(product.oldPrice)} ₽</del>}<strong>{rubles.format(product.price)} <span>₽</span></strong></div>
            <span className={`detail-stock ${product.stock > 0 ? 'is-in-stock' : 'is-out-of-stock'}`}><i />{product.availability}</span>
          </div>
          <div className="detail-actions"><ProductActions product={product}/><span className="purchase-note">Демо-корзина сохраняется на этом устройстве; оплаты нет.</span></div>
          <div className="pickup-note"><PackageCheck size={18} /><span><strong>{product.isAvailableToday ? 'Можно забрать сегодня' : 'Самовывоз в Омске'}</strong><small>{product.stock > 0 ? `Остаток: ${product.stock} шт. · уточните наличие перед визитом` : 'Под заказ · наличие уточняйте в мастерской'}</small></span></div>
          <div className="compat-preview"><p>Совместимость</p><div>{product.compatibility.map((item) => <span key={item}><Check size={13} />{item}</span>)}</div></div>
        </section>
      </div>
      <section className="product-information">
        <div className="info-heading"><div><p className="eyebrow">Подробно</p><h2 className="display-heading">Характеристики</h2></div><span>01 / 02</span></div>
        <div className="info-columns">
          <div><p className="info-kicker">Технический паспорт</p><table className="spec-table"><tbody>{Object.entries(specs).map(([key,value]) => <tr key={key}><th>{key}</th><td>{value}</td></tr>)}</tbody></table></div>
          <aside className="compatibility-card"><div className="compatibility-card__symbol"><Check size={19} /></div><p className="eyebrow">Сочетаемость</p><h3>Подходит к вашей сборке?</h3><p>Проверьте спецификацию перед покупкой. Если сомневаетесь — принесите велосипед в мастерскую, поможем сверить стандарт.</p><ul>{product.compatibility.map((item) => <li key={item}><Check size={14} />{item}</li>)}</ul><Link to="/service">Спросить мастера <ChevronRight size={14} /></Link></aside>
        </div>
      </section>
      {related.length > 0 && <section className="related-products">
        <div className="related-heading"><div><p className="eyebrow">Продолжить подбор</p><h2 className="display-heading">Похожие детали</h2></div><Link to={`/catalog?category=${encodeURIComponent(product.category)}`}>Вся категория <ArrowRight size={15} /></Link></div>
        <div className="product-grid product-grid--related">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
      </section>}
    </div>
  </main>;
}
