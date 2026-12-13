import { ArrowLeft, ArrowRight, Bike, ClipboardList, Heart, Scale, ShoppingBag, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

type PlaceholderKind = 'catalog' | 'product' | 'service' | 'booking' | 'cart' | 'favorites' | 'compare';
const content: Record<PlaceholderKind, { eyebrow: string; title: string; description: string; icon: typeof Bike; action?: { label: string; to: string }; note: string }> = {
  catalog: { eyebrow: 'Каталог · скоро', title: 'Хорошие детали. Без случайных решений.', description: 'Здесь появится каталог велосипедных компонентов и экипировки. Пока мы готовим ассортимент, можно посмотреть направления на главной странице.', icon: Bike, action: { label: 'На главную', to: '/' }, note: 'Каталог и карточки ассортимента пока не подключены.' },
  product: { eyebrow: 'Карточка товара · макет', title: 'Здесь будет карточка товара.', description: 'Подробности о компоненте, совместимости, материалах и наличии появятся на следующем этапе проекта.', icon: Bike, action: { label: 'В каталог', to: '/catalog' }, note: 'Данные о товарах не добавлены. Это визуальный плейсхолдер.' },
  service: { eyebrow: 'Мастерская · Омск', title: 'Сервис, который слышит велосипедиста.', description: 'Страница услуг и направлений мастерской готовится. Здесь появится описание работ, процессов и условий обслуживания.', icon: Wrench, action: { label: 'Записаться в сервис', to: '/booking' }, note: 'Список услуг и цены пока не опубликованы.' },
  booking: { eyebrow: 'Запись · скоро', title: 'Давайте обсудим ваш велосипед.', description: 'Форма онлайн-записи появится на следующем этапе. Пока страница показывает будущий сценарий — без отправки данных и бронирования.', icon: ClipboardList, action: { label: 'Посмотреть сервис', to: '/service' }, note: 'Запись сейчас недоступна. Данные никуда не отправляются.' },
  cart: { eyebrow: 'Корзина · макет', title: 'Корзина появится вместе с каталогом.', description: 'Сейчас здесь нет реальных товаров, оформления заказа или оплаты. Будущий сценарий будет добавлен после каталога.', icon: ShoppingBag, action: { label: 'В каталог', to: '/catalog' }, note: 'Покупка и оплата не подключены.' },
  favorites: { eyebrow: 'Избранное', title: 'Место для деталей, которые вам подходят.', description: 'Список избранного станет доступен, когда появятся реальные карточки компонентов.', icon: Heart, action: { label: 'Каталог', to: '/catalog' }, note: 'Избранное пока не сохраняется.' },
  compare: { eyebrow: 'Сравнение', title: 'Сравнивайте характеристики спокойно.', description: 'Инструмент сравнения появится вместе с ассортиментом и характеристиками товаров.', icon: Scale, action: { label: 'Каталог', to: '/catalog' }, note: 'Сравнение пока не работает.' },
};

export function PlaceholderPage({ kind }: { kind: PlaceholderKind }) {
  const params = useParams();
  const page = content[kind];
  const Icon = page.icon;
  const title = kind === 'product' && params.id ? `Карточка «${params.id}» появится позже.` : page.title;
  return <main className="page-wrap flex min-h-[65vh] items-center py-16">
    <div className="w-full overflow-hidden rounded-[24px] border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <div className="grid lg:grid-cols-[1.2fr_.8fr]">
        <div className="p-7 sm:p-12 lg:p-16">
          <p className="eyebrow">{page.eyebrow}</p><h1 className="display-heading mt-5 max-w-2xl text-4xl sm:text-6xl">{title}</h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-[hsl(var(--muted-foreground))]">{page.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {page.action && <Link to={page.action.to} className="button-primary">{page.action.label}<ArrowRight size={16} /></Link>}
            <Link to="/" className="button-secondary"><ArrowLeft size={16} /> На главную</Link>
          </div>
          <p className="mt-8 border-l-2 border-[#b4f83a] pl-3 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{page.note}</p>
        </div>
        <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(180,248,58,.10),transparent_60%)] lg:min-h-full">
          <div className="absolute h-64 w-64 rounded-full border border-[#b4f83a]/10" /><div className="absolute h-44 w-44 rounded-full border border-[#b4f83a]/15" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#b4f83a]/30 bg-[hsl(var(--background))] text-[#b4f83a] shadow-2xl"><Icon size={39} strokeWidth={1.4} /></div>
          <span className="absolute bottom-7 text-[10px] font-semibold uppercase tracking-[.18em] text-[hsl(var(--muted-foreground))]">Демо-версия · раздел в разработке</span>
        </div>
      </div>
    </div>
  </main>;
}
