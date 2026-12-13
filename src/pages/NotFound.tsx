import { ArrowLeft, Bike } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';

export default function NotFound() {
  return <main className="page-wrap flex min-h-[68vh] items-center justify-center py-16">
    <Seo title="Страница не найдена — ВелоДвиж Омск" description="Страница не найдена. Перейдите в каталог велосипедных компонентов или вернитесь на главную ВелоДвиж Омск."/>
    <div className="max-w-xl text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#b4f83a] text-[#11140b]"><Bike size={31} /></span>
      <p className="eyebrow mt-8">Маршрут потерялся</p>
      <h1 className="display-heading mt-4 text-7xl sm:text-9xl">404</h1>
      <p className="mt-5 text-lg font-semibold">Похоже, здесь дороги пока нет.</p>
      <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">Проверьте адрес или вернитесь на главную страницу ВелоДвиж.</p>
      <Link to="/" className="button-primary mt-8"><ArrowLeft size={16} /> На главную</Link>
    </div>
  </main>;
}
