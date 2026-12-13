import { ArrowDownRight, ArrowRight, ArrowUpRight, Wrench, ShieldCheck, Compass, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/hero-bike.jpg';
import { benefits, categories } from '../data/site';
import { Seo } from '../components/Seo';

export default function Home() {
  return (
    <main>
      <Seo title="ВелоДвиж Омск — компоненты и сервис велосипедов" description="Велосипедные компоненты, подбор деталей и внимательный сервис в Омске. Каталог, мастерская и запись на обслуживание."/>
      <section className="page-wrap pt-5 md:pt-8">
        <div className="relative min-h-[570px] overflow-hidden rounded-[24px] border border-white/5 bg-[#111418] sm:min-h-[620px]">
          <img src={heroImage} alt="Крупный план спортивного велосипеда в тёмной студии" className="absolute inset-0 h-full w-full object-cover object-[62%_center]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,13,15,.96)_0%,rgba(11,13,15,.83)_36%,rgba(11,13,15,.16)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,13,15,.48),transparent_42%)]" />
          <div className="relative z-10 flex min-h-[570px] flex-col justify-between p-7 sm:min-h-[620px] sm:p-12 lg:p-[68px]">
            <div className="flex items-center gap-2 text-xs font-medium text-white/60"><span className="h-2 w-2 rounded-full bg-[#b4f83a]" /> Омск · для тех, кто едет дальше</div>
            <div className="max-w-[600px] py-12">
              <p className="eyebrow animate-enter">Компоненты. Мастерская. Свой темп.</p>
              <h1 className="home-hero-title display-heading animate-enter delay-1 mt-5 text-white">Движение<br /><span className="text-[#b4f83a]">начинается</span><br />с деталей.</h1>
              <p className="animate-enter delay-2 mt-6 max-w-[420px] text-sm leading-6 text-white/70 sm:text-base">Подбор компонентов и внимательный сервис для поездок по городу, набережной и дальше за горизонт.</p>
              <div className="animate-enter delay-3 mt-8 flex flex-wrap gap-3">
                <Link to="/catalog" className="button-primary" data-testid="link-home-catalog">Каталог <ArrowRight size={17} /></Link>
                <Link to="/booking" className="button-secondary border-white/25 text-white hover:border-[#b4f83a]" data-testid="link-home-booking">Записаться в сервис <Wrench size={16} /></Link>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-[10px] uppercase tracking-[.2em] text-white/45">ВелоДвиж / Омск</span>
              <a href="#categories" className="flex items-center gap-2 text-xs text-white/60 transition-colors hover:text-[#b4f83a]">Листайте ниже <ArrowDownRight size={15} /></a>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 hidden h-[3px] w-[32%] bg-[#b4f83a] md:block" />
        </div>
      </section>

      <section id="categories" className="page-wrap scroll-mt-28 pt-20 sm:pt-28">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="eyebrow">Выберите направление</p><h2 className="home-section-heading display-heading mt-4 text-4xl sm:text-5xl">Соберите свой<br className="hidden sm:block" /> велосипед.</h2></div>
          <Link to="/catalog" className="inline-flex items-center gap-2 pb-1 text-sm font-semibold text-[#b4f83a] hover:gap-3 transition-all">Открыть каталог <ArrowUpRight size={17} /></Link>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Link to="/catalog" key={category.title} className={`group surface relative aspect-[.92] overflow-hidden transition-transform duration-300 hover:-translate-y-1 ${index === 0 || index === 7 ? 'lg:aspect-[1.05]' : ''}`} data-testid={`link-category-${index}`}>
              <img src={category.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
              <div className="image-overlay absolute inset-0" />
              <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-[10px] text-white/75">{String(index + 1).padStart(2, '0')}</span>
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                <h3 className="text-sm font-bold text-white sm:text-base">{category.title}</h3>
                <p className="mt-1 text-[10px] text-white/65 sm:text-xs">{category.note}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-5 text-xs text-[hsl(var(--muted-foreground))]">В каталоге доступны реальные позиции с характеристиками, совместимостью и наличием.</p>
      </section>

      <section className="page-wrap pt-24 sm:pt-32">
        <div className="surface relative overflow-hidden p-7 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#b4f83a]/10 sm:h-96 sm:w-96" />
          <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border border-[#b4f83a]/10 sm:h-72 sm:w-72" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_.8fr] lg:items-end">
            <div>
              <p className="eyebrow">Не просто ремонт</p>
              <h2 className="home-section-heading display-heading mt-4 max-w-[650px] text-4xl sm:text-6xl">Настраиваем<br />велосипед <span className="text-[#b4f83a]">под вас.</span></h2>
              <p className="mt-6 max-w-lg text-sm leading-7 text-[hsl(var(--muted-foreground))]">Мастерская — место, где можно спокойно разобраться в настройке, уходе и ощущениях от велосипеда. Без лишнего шума — с вниманием к мелочам.</p>
              <Link to="/service" className="button-primary mt-8" data-testid="link-service">О сервисе <ArrowRight size={17} /></Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[hsl(var(--secondary))] p-5"><Wrench className="text-[#b4f83a]" size={21} /><p className="mt-8 text-sm font-semibold">Точная настройка</p><p className="mt-2 text-xs leading-5 text-[hsl(var(--muted-foreground))]">От переключения передач до посадки.</p></div>
              <div className="mt-7 rounded-2xl bg-[hsl(var(--secondary))] p-5"><ShieldCheck className="text-[#b4f83a]" size={21} /><p className="mt-8 text-sm font-semibold">Бережный подход</p><p className="mt-2 text-xs leading-5 text-[hsl(var(--muted-foreground))]">Понятно объясняем каждый этап.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="page-wrap scroll-mt-28 pt-24 sm:pt-32">
        <div className="grid gap-12 lg:grid-cols-[.75fr_1.25fr]">
          <div>
            <p className="eyebrow">Почему мы</p>
            <h2 className="home-section-heading display-heading mt-4 text-4xl sm:text-5xl">Едем в<br />одну сторону.</h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-[hsl(var(--muted-foreground))]">За хорошими поездками стоят не только километры. Важны детали, люди и уверенность в своём велосипеде.</p>
          </div>
          <div className="grid gap-0 sm:grid-cols-2">
            {benefits.map((item) => <article key={item.number} className="border-t border-[hsl(var(--border))] py-5 sm:px-5 sm:py-6">
              <div className="flex items-start justify-between"><span className="text-xs font-semibold text-[#b4f83a]">{item.number}</span><Compass size={17} className="text-[hsl(var(--muted-foreground))]" /></div>
              <h3 className="mt-5 text-base font-semibold">{item.title}</h3><p className="mt-2 max-w-xs text-xs leading-5 text-[hsl(var(--muted-foreground))]">{item.text}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section className="page-wrap pt-20 sm:pt-28">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[20px] bg-[#b4f83a] p-7 text-[#11140b] sm:flex-row sm:items-center sm:p-10">
          <div className="flex gap-4"><Sparkles className="mt-1 shrink-0" size={22} /><div><p className="text-xs font-bold uppercase tracking-[.16em]">Первый шаг — просто поговорить</p><h2 className="mt-2 text-2xl font-bold tracking-[-.05em] sm:text-3xl">Есть идея для велосипеда?</h2><p className="mt-2 max-w-lg text-sm text-[#283019]/75">Расскажите о маршруте, а мы поможем сориентироваться в решениях.</p></div></div>
          <Link to="/booking" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#11140b] px-6 py-4 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">Записаться в сервис <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
