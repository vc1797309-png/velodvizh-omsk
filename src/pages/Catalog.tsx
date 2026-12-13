import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDownWideNarrow, Check, ChevronDown, Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/catalog/Breadcrumbs';
import { ProductCard } from '../components/catalog/ProductCard';
import { brands, categories, products } from '../data/products';
import '../styles/catalog.css';
import { Seo } from '../components/Seo';

const priceFloor = 350;
const priceCeiling = 30000;
const sortOptions = [
  { value: 'newest', label: 'Сначала новинки' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'rating', label: 'По рейтингу' },
];

function CatalogFilters({ params, update, clear, idPrefix }: { params: URLSearchParams; update: (key: string, value: string, replace?: boolean) => void; clear: () => void; idPrefix: string }) {
  const selectedBrands = params.getAll('brand');
  const minPrice = Math.max(priceFloor, Number(params.get('min') || priceFloor));
  const maxPrice = Math.min(priceCeiling, Number(params.get('max') || priceCeiling));
  const setBrands = (brand: string, checked: boolean) => {
    const next = new URLSearchParams(params);
    next.delete('brand');
    [...selectedBrands.filter((item) => item !== brand), ...(checked ? [brand] : [])].forEach((item) => next.append('brand', item));
    update('brand-list', next.toString());
  };
  return <div className="catalog-filter-content">
    <div className="filter-heading"><span>Подбор деталей</span><button className="filter-reset" onClick={clear} type="button"><RotateCcw size={13} /> Сбросить</button></div>
    <label className="filter-label" htmlFor={`${idPrefix}-filter-category`}>Категория</label>
    <div className="filter-select-wrap"><select id={`${idPrefix}-filter-category`} value={params.get('category') || ''} onChange={(event) => update('category', event.target.value)} data-testid="select-category">
      <option value="">Все категории</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}
    </select><ChevronDown size={15} /></div>
    <div className="filter-block">
      <div className="filter-label">Бренд</div>
      <div className="filter-checks">{brands.map((brand) => <label className="filter-check" key={brand}>
        <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={(event) => setBrands(brand, event.target.checked)} />
        <span className="custom-check"><Check size={12} /></span><span>{brand}</span><small>{products.filter((item) => item.brand === brand).length}</small>
      </label>)}</div>
    </div>
    <div className="filter-block">
      <div className="filter-label">Цена, ₽</div>
      <div className="price-inputs"><label><span>от</span><input aria-label="Цена от" type="number" min={priceFloor} max={maxPrice} value={minPrice} onChange={(event) => update('min', String(Math.min(Number(event.target.value) || priceFloor, maxPrice)))} /></label>
        <label><span>до</span><input aria-label="Цена до" type="number" min={minPrice} max={priceCeiling} value={maxPrice} onChange={(event) => update('max', String(Math.max(Number(event.target.value) || priceCeiling, minPrice)))} /></label></div>
      <div className="range-sliders" style={{ '--range-start': `${((minPrice - priceFloor) / (priceCeiling - priceFloor)) * 100}%`, '--range-end': `${((maxPrice - priceFloor) / (priceCeiling - priceFloor)) * 100}%` } as CSSProperties}>
        <div className="range-track" />
        <input aria-label="Минимальная цена" type="range" min={priceFloor} max={priceCeiling} value={minPrice} onChange={(event) => update('min', String(Math.min(Number(event.target.value), maxPrice - 100)))} />
        <input aria-label="Максимальная цена" type="range" min={priceFloor} max={priceCeiling} value={maxPrice} onChange={(event) => update('max', String(Math.max(Number(event.target.value), minPrice + 100)))} />
      </div>
      <div className="price-bounds"><span>350 ₽</span><span>30 000 ₽</span></div>
    </div>
    <div className="filter-block">
      <div className="filter-label">Совместимость</div>
      <div className="filter-checks filter-checks--compact">{['Shimano', 'SRAM'].map((drive) => <label className="filter-check" key={drive}>
        <input type="checkbox" checked={params.getAll('drive').includes(drive)} onChange={(event) => {
          const next = new URLSearchParams(params);
          const current = next.getAll('drive').filter((value) => value !== drive);
          next.delete('drive');
          [...current, ...(event.target.checked ? [drive] : [])].forEach((value) => next.append('drive', value));
          update('drive-list', next.toString());
        }} />
        <span className="custom-check"><Check size={12} /></span>{drive}
      </label>)}</div>
    </div>
    <div className="filter-row">
      <label className="filter-label" htmlFor={`${idPrefix}-filter-speeds`}>Скорости</label>
      <div className="filter-select-wrap"><select id={`${idPrefix}-filter-speeds`} value={params.get('speeds') || ''} onChange={(event) => update('speeds', event.target.value)}><option value="">Любое число</option>{[8,9,10,11,12].map((speed) => <option key={speed} value={speed}>{speed} скоростей</option>)}</select><ChevronDown size={15} /></div>
    </div>
    <div className="filter-row">
      <label className="filter-label" htmlFor={`${idPrefix}-filter-wheel`}>Размер колеса</label>
      <div className="filter-select-wrap"><select id={`${idPrefix}-filter-wheel`} value={params.get('wheel') || ''} onChange={(event) => update('wheel', event.target.value)}><option value="">Любой размер</option>{['26','27.5','29'].map((size) => <option key={size} value={size}>{size}″</option>)}</select><ChevronDown size={15} /></div>
    </div>
    <label className="filter-toggle"><input type="checkbox" checked={params.get('today') === '1'} onChange={(event) => update('today', event.target.checked ? '1' : '')} /><span className="toggle-ui" /><span>Можно забрать сегодня</span></label>
  </div>;
}

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [visibleCount, setVisibleCount] = useState(9);
  useEffect(() => setQuery(params.get('q') || ''), [params]);
  const update = (key: string, value: string, replace = false) => {
    if (key === 'brand-list' || key === 'drive-list') {
      const next = new URLSearchParams(value);
      setParams(next, { replace });
      return;
    }
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace });
  };
  const clear = () => { setParams(new URLSearchParams(), { replace: false }); setQuery(''); };
  useEffect(() => {
    const timer = window.setTimeout(() => update('q', query, true), 220);
    return () => window.clearTimeout(timer);
  }, [query]);
  useEffect(() => setVisibleCount(9), [params.toString()]);

  const filteredProducts = useMemo(() => {
    const search = (params.get('q') || '').trim().toLocaleLowerCase('ru');
    const selectedBrands = params.getAll('brand');
    const drives = params.getAll('drive');
    const category = params.get('category');
    const min = Number(params.get('min') || priceFloor);
    const max = Number(params.get('max') || priceCeiling);
    const today = params.get('today') === '1';
    const speeds = params.get('speeds');
    const wheel = params.get('wheel');
    const result = products.filter((product) => {
      const matchesSearch = !search || `${product.name} ${product.brand}`.toLocaleLowerCase('ru').includes(search);
      const matchesDrive = !drives.length || drives.some((drive) => product.drivetrain === drive || product.compatibility.some((item) => item.toLowerCase().includes(drive.toLowerCase())));
      return matchesSearch && (!category || product.category === category) && (!selectedBrands.length || selectedBrands.includes(product.brand)) && product.price >= min && product.price <= max && (!today || product.isAvailableToday) && matchesDrive && (!speeds || String(product.speeds) === speeds) && (!wheel || String(product.wheelSize) === wheel);
    });
    switch (params.get('sort')) {
      case 'price-asc': return result.sort((a,b) => a.price - b.price);
      case 'price-desc': return result.sort((a,b) => b.price - a.price);
      case 'rating': return result.sort((a,b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      default: return result.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    }
  }, [params]);
  const anyFilters = Array.from(params.keys()).some((key) => key !== 'sort');
  const itemList = { '@context':'https://schema.org', '@type':'ItemList', name:'Каталог велосипедных компонентов ВелоДвиж Омск', numberOfItems:filteredProducts.length, itemListElement:filteredProducts.map((p,index)=>({'@type':'ListItem',position:index+1,name:p.name,url:`/product/${p.id}`})) };
  return <main className="catalog-page">
    <Seo title="Каталог велосипедных компонентов — ВелоДвиж Омск" description="Подберите велосипедные компоненты по категории, бренду, совместимости и цене. Каталог ВелоДвиж в Омске." schema={itemList}/>
    <div className="page-wrap">
      <Breadcrumbs items={[{ label: 'Каталог' }]} />
      <header className="catalog-intro">
        <div><p className="eyebrow">Компоненты · Омск</p><h1 className="display-heading">Детали, которые<br /><span>меняют ход.</span></h1></div>
        <p>Подберите нужный компонент по совместимости, размеру и наличию. В каталоге — только конкретные детали с характеристиками.</p>
      </header>
      <div className="catalog-searchbar">
        <Search size={19} />
        <input aria-label="Поиск по каталогу" type="search" placeholder="Найти деталь или бренд" value={query} onChange={(event) => setQuery(event.target.value)} data-testid="input-catalog-search" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Очистить поиск" className="search-clear"><X size={17} /></button>}
        <kbd>⌘ K</kbd>
      </div>
      <div className="catalog-layout">
        <aside className="catalog-sidebar">
          <CatalogFilters params={params} update={update} clear={clear} idPrefix="desktop" />
        </aside>
        <div className="catalog-results">
          <details className="mobile-filter-panel">
            <summary><span><SlidersHorizontal size={16} /> Фильтры</span><ChevronDown size={16} /></summary>
            <CatalogFilters params={params} update={update} clear={clear} idPrefix="mobile" />
          </details>
          <div className="results-toolbar">
            <div><span className="results-count">{filteredProducts.length}</span><span className="results-caption"> деталей в каталоге</span></div>
            <label className="sort-control"><ArrowDownWideNarrow size={16} /><span>Сортировка</span><select aria-label="Сортировка товаров" value={params.get('sort') || 'newest'} onChange={(event) => update('sort', event.target.value === 'newest' ? '' : event.target.value)} data-testid="select-sort">
              {sortOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
            </select><ChevronDown size={14} /></label>
          </div>
          {filteredProducts.length ? <>
            <div className="product-grid">{filteredProducts.slice(0, visibleCount).map((product) => <ProductCard product={product} query={params.get('q') || ''} key={product.id} />)}</div>
            {visibleCount < filteredProducts.length && <div className="show-more-wrap"><button className="show-more" onClick={() => setVisibleCount((count) => count + 9)} type="button">Показать ещё <span>({filteredProducts.length - visibleCount})</span></button></div>}
          </> : <div className="catalog-empty"><div className="empty-icon"><Filter size={24} /></div><p className="eyebrow">Ничего не нашлось</p><h2>Слишком точный поиск?</h2><p>Попробуйте изменить запрос или убрать часть фильтров.</p><button type="button" className="button-primary" onClick={clear}>Сбросить фильтры</button></div>}
        </div>
      </div>
    </div>
  </main>;
}
