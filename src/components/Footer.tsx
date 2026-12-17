import { ArrowUpRight, Bike, MapPin, Phone, Clock, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteSettings } from '../data/site-settings';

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
            <p className="flex gap-3"><MapPin className="mt-0.5 text-[#b4f83a]" size={17} /><span>{siteSettings.address}<br /><span className="text-xs">{siteSettings.contactNote}</span></span></p>
            <p className="flex gap-3"><Phone className="mt-0.5 text-[#b4f83a]" size={17} /><span>{siteSettings.phone}</span></p>
            {siteSettings.email && <p className="flex gap-3"><Mail className="mt-0.5 text-[#b4f83a]" size={17} /><a href={`mailto:${siteSettings.email}`}>{siteSettings.email}</a></p>}
            <p className="flex gap-3"><Clock className="mt-0.5 text-[#b4f83a]" size={17} /><span>{siteSettings.hours}</span></p>
            {siteSettings.socialLinks.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="hover:text-[#b4f83a]">{link.label}</a>)}
          </div>
          <a
            href={`https://2gis.ru/omsk/search/${encodeURIComponent(siteSettings.address)}`}
            target="_blank"
            rel="noreferrer"
            className="group mt-5 block overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--background))] transition hover:border-[#b4f83a]/60"
            aria-label={`Открыть пример адреса ${siteSettings.address} в 2ГИС`}
          >
            <span className="relative flex h-24 items-center justify-center overflow-hidden bg-[linear-gradient(28deg,transparent_46%,rgba(180,248,58,.18)_47%,rgba(180,248,58,.18)_49%,transparent_50%),linear-gradient(145deg,transparent_38%,rgba(148,163,184,.16)_39%,rgba(148,163,184,.16)_41%,transparent_42%),linear-gradient(90deg,rgba(148,163,184,.08)_1px,transparent_1px),linear-gradient(rgba(148,163,184,.08)_1px,transparent_1px)] bg-[size:auto,auto,28px_28px,28px_28px]">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#b4f83a] text-[#11140b] shadow-lg"><MapPin size={19} /></span>
              <span className="absolute left-3 top-3 rounded-full bg-[hsl(var(--card))]/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[hsl(var(--foreground))]">2ГИС · ОМСК</span>
              <span className="absolute bottom-2 right-3 text-[10px] font-semibold text-[hsl(var(--foreground))] group-hover:text-[#b4f83a]">Открыть карту ↗</span>
            </span>
            <span className="block px-3 py-2 text-[10px] leading-4 text-[hsl(var(--muted-foreground))]">Пример адреса; метка не подтверждает расположение магазина.</span>
          </a>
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
