import { ArrowUpRight, Bike, MapPin, Phone, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <div className="page-wrap grid gap-12 py-14 md:grid-cols-[1.3fr_.8fr_1fr] md:py-16">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#b4f83a] text-[#11140b]"><Bike size={22} /></span>
            <span className="text-[17px] font-extrabold tracking-[-.05em]">ВЕЛО<span className="text-[#b4f83a]">ДВИЖ</span></span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-[hsl(var(--muted-foreground))]">Место для тех, кто выбирает свой темп. Велосипедные компоненты и заботливый сервис в Омске.</p>
          <p className="mt-5 text-[11px] text-[hsl(var(--muted-foreground))]">Демонстрационный проект. Контактные данные ниже — примеры.</p>
        </div>
        <div>
          <p className="eyebrow">Навигация</p>
          <div className="mt-5 grid gap-3 text-sm text-[hsl(var(--muted-foreground))]">
            <Link className="hover:text-[#b4f83a]" to="/catalog">Каталог</Link>
            <Link className="hover:text-[#b4f83a]" to="/service">Сервис и ремонт</Link>
            <Link className="hover:text-[#b4f83a]" to="/booking">Запись в мастерскую</Link>
          </div>
        </div>
        <div>
          <p className="eyebrow">На связи · демо-данные</p>
          <div className="mt-5 grid gap-4 text-sm text-[hsl(var(--muted-foreground))]">
            <p className="flex gap-3"><MapPin className="mt-0.5 text-[#b4f83a]" size={17} /><span>г. Омск, ул. Ленина, 21<br /><span className="text-xs">Демо-адрес, уточнить перед публикацией</span></span></p>
            <p className="flex gap-3"><Phone className="mt-0.5 text-[#b4f83a]" size={17} /><span>+7 (3812) 00-00-00<br /><span className="text-xs">Демо-номер, не для звонков</span></span></p>
            <p className="flex gap-3"><Clock className="mt-0.5 text-[#b4f83a]" size={17} /><span>График работы будет указан позже</span></p>
          </div>
        </div>
      </div>
      <div className="border-t border-[hsl(var(--border))]">
        <div className="page-wrap flex flex-col gap-3 py-5 text-xs text-[hsl(var(--muted-foreground))] sm:flex-row sm:items-center sm:justify-between">
          <span>© ВелоДвиж Омск · демонстрационная версия</span>
          <Link to="/catalog" className="inline-flex items-center gap-1 hover:text-[#b4f83a]">Исследовать каталог <ArrowUpRight size={14} /></Link>
        </div>
      </div>
    </footer>
  );
}
