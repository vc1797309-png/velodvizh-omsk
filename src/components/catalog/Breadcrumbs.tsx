import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return <nav aria-label="Хлебные крошки" className="catalog-breadcrumbs">
    <Link to="/" aria-label="На главную"><Home size={14} /></Link>
    {items.map((item, index) => <span className="catalog-breadcrumbs__item" key={`${item.label}-${index}`}>
      <ChevronRight size={13} />
      {item.to && index < items.length - 1 ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
    </span>)}
  </nav>;
}
