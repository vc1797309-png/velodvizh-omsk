import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, Heart, Minus, Plus, Scale, ShoppingBag, Trash2, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { products } from '../data/products';
import { ProductCard } from '../components/catalog/ProductCard';
import { ProductActions } from '../components/catalog/ProductActions';
import { Seo } from '../components/Seo';
import { useStore } from '../state/StoreContext';
import type { DemoBooking, DemoOrder } from '../state/StoreContext';

const money = new Intl.NumberFormat('ru-RU');
const rub = (n: number) => `${money.format(Number.isFinite(n) ? Math.max(0, n) : 0)} ₽`;
const wrap = 'page-wrap py-12 sm:py-16';
const h1 = 'display-heading mt-3 text-4xl sm:text-6xl';
const panel = 'surface p-5 sm:p-7';
const deliveryOptions = [['Центр',200],['Левый берег',250],['Заречье',250],['Советский округ',300],['Ленинский округ',300]] as const;
const validRussianPhone = (phone: string) => { const digits = phone.replace(/\D/g, ''); return /^7\d{10}$/.test(digits) || /^8\d{10}$/.test(digits); };
const phoneSchema = z.string().trim().min(1, 'Укажите номер телефона').refine(validRussianPhone, 'Введите российский номер: 11 цифр, начиная с 7 или 8');
const orderFormSchema = z.object({
  name: z.string().trim().min(2, 'Введите имя (не менее 2 символов)'),
  phone: phoneSchema,
  address: z.string().trim().min(5, 'Укажите улицу и номер дома'),
});
const bookingFormSchema = z.object({
  name: z.string().trim().min(2, 'Введите имя (не менее 2 символов)'),
  phone: phoneSchema,
  service: z.string().min(1, 'Выберите услугу'),
  date: z.string().min(1, 'Выберите дату'),
  time: z.string().min(1, 'Выберите время'),
});
const services = [
  { name:'Замена цепи и звёзд', low:600, high:1800, duration:'от 40 минут' },
  { name:'Переборка втулок', low:1200, high:2800, duration:'от 1,5 часов' },
  { name:'Замена тросов и рубашек', low:700, high:1600, duration:'от 1 часа' },
  { name:'Замена покрышек и камер', low:400, high:900, duration:'от 30 минут' },
  { name:'Настройка переключателей', low:500, high:1200, duration:'от 30 минут' },
  { name:'ТО колёс', low:900, high:2200, duration:'от 1 часа' },
  { name:'Замена подшипников', low:800, high:2400, duration:'от 1 часа' },
  { name:'Мойка и полировка', low:900, high:1900, duration:'от 1,5 часов' },
];
function PageIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) { return <header className="mb-9"><p className="eyebrow">{eyebrow}</p><h1 className={h1}>{title}</h1><p className="mt-5 max-w-2xl text-sm leading-7 text-[hsl(var(--muted-foreground))]">{text}</p></header>; }
function Empty({ icon: Icon, title, text, to, action }: { icon: typeof Heart; title: string; text: string; to: string; action: string }) { return <section className={`${panel} flex min-h-72 flex-col items-center justify-center text-center`}><Icon className="text-[#b4f83a]" size={31}/><h2 className="mt-5 text-xl font-bold">{title}</h2><p className="mt-2 max-w-sm text-sm leading-6 text-[hsl(var(--muted-foreground))]">{text}</p><Link className="button-primary mt-6" to={to} data-testid="link-empty-action">{action}<ArrowRight size={16}/></Link></section>; }

export function CartPage() {
  const { cart, setQuantity, removeFromCart, clearCart, saveOrder } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(false);
  const [district, setDistrict] = useState<(typeof deliveryOptions)[number][0]>('Центр');
  const form = useForm<z.infer<typeof orderFormSchema>>({ resolver: zodResolver(orderFormSchema), defaultValues: { name: '', phone: '', address: '' } });
  const navigate = useNavigate();
  const lines = cart.map((line) => ({ ...line, product: products.find((product) => product.id === line.productId) })).filter((line): line is typeof line & { product: (typeof products)[number] } => !!line.product);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const discount = coupon ? Math.round(subtotal * .1) : 0;
  const freeDelivery = subtotal >= 5000;
  const delivery = freeDelivery ? 0 : deliveryOptions.find(([label]) => label === district)?.[1] ?? 200;
  const total = Math.max(0, subtotal - discount + delivery);
  const submit = (data: z.infer<typeof orderFormSchema>) => {
    if (!lines.length) return;
    const order: DemoOrder = { id: `VD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`, createdAt: new Date().toISOString(), name: data.name.trim(), phone: data.phone.trim(), district, address: data.address.trim(), items: lines.map(({ productId, quantity }) => ({ productId, quantity })), subtotal, discount, delivery, total };
    saveOrder(order); clearCart(); setCoupon(false); setCouponInput(''); form.reset(); navigate(`/order/accepted/${order.id}`);
  };
  return <main className={wrap}><Seo title="Корзина и оформление заказа — ВелоДвиж Омск" description="Проверьте состав корзины, выберите доставку по Омску и оформите демонстрационный заказ без оплаты."/><PageIntro eyebrow="Корзина · оформление без оплаты" title="Ваш маршрут начинается здесь." text="Проверьте детали и количество. Заказ сохраняется только на этом устройстве, оплату мы не принимаем."/>
    {!lines.length ? <Empty icon={ShoppingBag} title="Корзина пока пуста" text="Выберите подходящие компоненты — они появятся здесь." to="/catalog" action="Перейти в каталог"/> :
    <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_.65fr]">
      <section className="grid gap-3" aria-label="Товары в корзине">{lines.map(({ product, quantity }) => <article key={product.id} className={`${panel} flex flex-col gap-4 sm:flex-row sm:items-center`} data-testid={`cart-item-${product.id}`}>
        <img src={product.image} alt={product.name} className="h-24 w-28 rounded-xl object-cover"/>
        <div className="min-w-0 flex-1"><Link to={`/product/${product.id}`} className="font-semibold hover:text-[#b4f83a]">{product.name}</Link><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">{rub(product.price)} за шт.</p></div>
        <div className="flex items-center gap-2"><button type="button" className="icon-button !h-9 !w-9" onClick={() => setQuantity(product.id, quantity - 1)} aria-label="Уменьшить количество" data-testid={`button-quantity-minus-${product.id}`}><Minus size={15}/></button><output className="min-w-7 text-center" data-testid={`text-quantity-${product.id}`}>{quantity}</output><button type="button" className="icon-button !h-9 !w-9" onClick={() => setQuantity(product.id, quantity + 1)} aria-label="Увеличить количество" data-testid={`button-quantity-plus-${product.id}`}><Plus size={15}/></button></div>
        <strong className="min-w-24 text-right">{rub(product.price * quantity)}</strong><button type="button" onClick={() => removeFromCart(product.id)} className="icon-button !h-9 !w-9" aria-label={`Удалить ${product.name}`} data-testid={`button-remove-${product.id}`}><Trash2 size={15}/></button>
      </article>)}</section>
      <aside className={`${panel} lg:sticky lg:top-24`}><h2 className="text-xl font-bold">Ваш заказ</h2>
        <div className="mt-5 flex gap-2"><label className="sr-only" htmlFor="coupon">Промокод</label><input id="coupon" className="form-input flex-1" placeholder="Промокод" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} data-testid="input-coupon"/><button className="button-secondary !px-4 !py-2" type="button" onClick={() => { if (couponInput.trim().toUpperCase() === 'VELO10') { setCoupon(true); toast.success('Скидка 10% применена'); } else { setCoupon(false); toast.error('Промокод не найден'); } }} data-testid="button-apply-coupon">Применить</button></div>
        {coupon && <p className="mt-2 text-xs text-[#b4f83a]">VELO10 · скидка 10% на товары</p>}
        <label className="mt-5 block text-sm font-medium" htmlFor="delivery-district">Район доставки</label><select id="delivery-district" className="form-input mt-2 w-full" value={district} onChange={(e) => setDistrict(e.target.value as typeof district)} data-testid="select-delivery-district">{deliveryOptions.map(([label,price]) => <option key={label} value={label}>{label} · {rub(price)}</option>)}</select>
        <p className="mt-3 rounded-xl bg-[hsl(var(--secondary))] p-3 text-xs leading-5 text-[hsl(var(--muted-foreground))]" data-testid="text-free-delivery">{freeDelivery ? 'Доставка бесплатна: сумма товаров до скидки — от 5 000 ₽.' : `Бесплатная доставка от 5 000 ₽ по сумме товаров до скидки. Осталось ${rub(5000-subtotal)}.`}</p>
        <dl className="mt-5 grid gap-3 border-t border-[hsl(var(--border))] pt-4 text-sm"><div className="flex justify-between"><dt className="text-[hsl(var(--muted-foreground))]">Товары</dt><dd>{rub(subtotal)}</dd></div><div className="flex justify-between"><dt className="text-[hsl(var(--muted-foreground))]">Скидка</dt><dd>−{rub(discount)}</dd></div><div className="flex justify-between"><dt className="text-[hsl(var(--muted-foreground))]">Доставка</dt><dd>{delivery ? rub(delivery) : 'Бесплатно'}</dd></div><div className="flex justify-between border-t border-[hsl(var(--border))] pt-3 text-lg font-bold"><dt>Итого</dt><dd data-testid="text-cart-total">{rub(total)}</dd></div></dl>
        <Form {...form}><form className="mt-5 grid gap-3" onSubmit={form.handleSubmit(submit)}>
          <FormField control={form.control} name="name" render={({ field }) => <FormItem className="form-label"><FormLabel>Ваше имя</FormLabel><FormControl><input className="form-input mt-2" autoComplete="name" {...field} data-testid="input-customer-name"/></FormControl><FormMessage/></FormItem>}/>
          <FormField control={form.control} name="phone" render={({ field }) => <FormItem className="form-label"><FormLabel>Телефон</FormLabel><FormControl><input className="form-input mt-2" type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 900 000-00-00" {...field} data-testid="input-customer-phone"/></FormControl><FormMessage/></FormItem>}/>
          <FormField control={form.control} name="address" render={({ field }) => <FormItem className="form-label"><FormLabel>Адрес доставки</FormLabel><FormControl><input className="form-input mt-2" autoComplete="street-address" placeholder="Улица, дом, квартира" {...field} data-testid="input-delivery-address"/></FormControl><FormMessage/></FormItem>}/>
          <button className="button-primary mt-1 w-full" type="submit" data-testid="button-submit-order">Оформить демо-заказ <ArrowRight size={16}/></button><p className="text-center text-[11px] leading-5 text-[hsl(var(--muted-foreground))]">Без оплаты. Указанные контакты и заказ останутся только в этом браузере.</p>
        </form></Form>
      </aside>
    </div>}</main>;
}

export function FavoritesPage() {
  const { favorites } = useStore(); const selected = products.filter((p) => favorites.includes(p.id));
  return <main className={wrap}><Seo title="Избранные товары — ВелоДвиж Омск" description="Сохранённые велосипедные компоненты из каталога ВелоДвиж Омск."/><PageIntro eyebrow="Сохранённое" title="Избранные детали." text="Ваш личный список компонентов, сохранённый на этом устройстве."/>
    {selected.length ? <div className="product-grid">{selected.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <Empty icon={Heart} title="Пока ничего не сохранено" text="Нажмите на сердце в карточке товара, чтобы вернуться к нему позже." to="/catalog" action="Открыть каталог"/>}</main>;
}
export function ComparePage() {
  const { compare, toggleCompare } = useStore(); const selected = products.filter((p) => compare.includes(p.id));
  const rows = useMemo(() => {
    const dictionaries: Record<string,string>[] = selected.map((p) => ({ Бренд:p.brand, Категория:p.category, Цена:rub(p.price), Рейтинг:`${p.rating.toFixed(1)} / 5`, Наличие:p.availability, Совместимость:p.compatibility.join(', '), Вес:p.weight, Материал:p.material, Скорости:p.speeds ? `${p.speeds}` : '—', Размер_колеса:p.wheelSize ? `${p.wheelSize}″` : '—', ...p.specs }));
    const keys = [...new Set(dictionaries.flatMap((item) => Object.keys(item)))];
    return keys.map((key) => { const values = dictionaries.map((item) => String(item[key as keyof typeof item] ?? '—')); return { key: key.replace('_',' '), values, differs: new Set(values).size > 1 }; });
  }, [selected]);
  return <main className={wrap}><Seo title="Сравнение велосипедных товаров — ВелоДвиж Омск" description="Сопоставьте характеристики выбранных компонентов и выберите подходящую деталь."/><PageIntro eyebrow="Подбор · до 4 товаров" title="Сравните по делу." text="Разные характеристики подсвечены, чтобы важные отличия было проще заметить."/>
    {!selected.length ? <Empty icon={Scale} title="Список сравнения пуст" text="Добавляйте товары к сравнению кнопкой с весами в каталоге." to="/catalog" action="Выбрать товары"/> : <div className={`${panel} overflow-x-auto`}><table className="min-w-[680px] w-full border-collapse text-left"><thead><tr><th className="w-40 p-3 text-xs text-[hsl(var(--muted-foreground))]">Характеристика</th>{selected.map((p) => <th key={p.id} className="min-w-48 border-l border-[hsl(var(--border))] p-3 align-top"><img src={p.image} alt={p.name} className="h-28 w-full rounded-lg object-cover"/><Link to={`/product/${p.id}`} className="mt-3 block text-sm font-semibold hover:text-[#b4f83a]">{p.name}</Link><div className="mt-3"><ProductActions product={p} compact/></div><button className="mt-2 text-xs text-[hsl(var(--muted-foreground))] hover:text-red-400" type="button" onClick={() => toggleCompare(p)} data-testid={`button-remove-compare-${p.id}`}>Убрать</button></th>)}</tr></thead><tbody>{rows.map(({key,values,differs}) => <tr key={key} className="border-t border-[hsl(var(--border))]"><th className="p-3 text-xs font-medium text-[hsl(var(--muted-foreground))]">{key}</th>{selected.map((p,i) => <td key={p.id} className={`border-l border-[hsl(var(--border))] p-3 text-sm ${differs ? 'bg-[#b4f83a]/[.08] font-semibold' : ''}`}>{values[i] ?? '—'}</td>)}</tr>)}</tbody></table></div>}</main>;
}

export function ServicePage() {
  return <main className={wrap}><Seo title="Ремонт велосипедов и сервис — ВелоДвиж Омск" description="Восемь услуг велосипедной мастерской в Омске: примерные цены и сроки, запись на удобное время."/><PageIntro eyebrow="Мастерская · Омск" title="Пусть велосипед едет ровно." text="Работы и диапазоны ниже — оценочные демонстрационные значения. Точная стоимость зависит от велосипеда, деталей и состояния узлов."/>
    <div className="grid gap-3 md:grid-cols-2">{services.map((s,i) => <article className={`${panel} flex items-center gap-4`} key={s.name}><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-[#b4f83a] font-bold">{String(i+1).padStart(2,'0')}</span><div className="min-w-0 flex-1"><h2 className="font-semibold">{s.name}</h2><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{s.duration}</p></div><strong className="text-right text-sm">{rub(s.low)}–{rub(s.high)}</strong></article>)}</div>
    <p className="mt-5 text-xs text-[hsl(var(--muted-foreground))]">Цены и длительность приведены для демонстрации, не являются публичной офертой.</p><Link to="/booking" className="button-primary mt-7" data-testid="link-book-service">Записаться в мастерскую <Wrench size={16}/></Link></main>;
}
function nextWorkdays() { const result: Date[]=[]; const date=new Date(); while(result.length<7){ date.setDate(date.getDate()+1); if(date.getDay()!==0&&date.getDay()!==6) result.push(new Date(date)); } return result; }
const localDateValue = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateLabel = (d: Date) => new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'long'}).format(d);
export function BookingPage() {
  const { saveBooking } = useStore(); const navigate=useNavigate(); const days=useMemo(nextWorkdays,[]);
  const form=useForm<z.infer<typeof bookingFormSchema>>({resolver:zodResolver(bookingFormSchema),defaultValues:{service:services[0].name,date:localDateValue(days[0]),time:'10:00',name:'',phone:''}});
  const submit=(data:z.infer<typeof bookingFormSchema>)=>{const record:DemoBooking={id:`VM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`,createdAt:new Date().toISOString(),name:data.name.trim(),phone:data.phone.trim(),service:data.service,date:data.date,time:data.time};saveBooking(record);navigate(`/booking/confirmed/${record.id}`);};
  return <main className={wrap}><Seo title="Запись на ремонт велосипеда — ВелоДвиж Омск" description="Выберите услугу, день и время визита в мастерскую ВелоДвиж в Омске. Демо-заявка сохраняется локально."/><PageIntro eyebrow="Запись в мастерскую · демо" title="Выберите время для велосипеда." text="Заявка сохранится на этом устройстве. Мастерская не получает данные автоматически."/>
    <Form {...form}><form className={`${panel} grid gap-5 md:grid-cols-2`} onSubmit={form.handleSubmit(submit)}>
      <FormField control={form.control} name="service" render={({field})=><FormItem className="form-label"><FormLabel>Услуга</FormLabel><FormControl><select className="form-input mt-2 w-full" {...field} data-testid="select-booking-service">{services.map((s)=><option key={s.name} value={s.name}>{s.name}</option>)}</select></FormControl><FormMessage/></FormItem>}/>
      <FormField control={form.control} name="date" render={({field})=><FormItem className="form-label md:col-span-2"><FormLabel>Дата визита</FormLabel><FormControl><div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" role="group" aria-label="Выберите дату визита" data-testid="group-booking-dates">{days.map((day)=>{const value=localDateValue(day);const selected=field.value===value;return <button key={value} type="button" aria-pressed={selected} onClick={()=>field.onChange(value)} className={`rounded-xl border px-3 py-3 text-left text-xs capitalize transition-colors ${selected?'border-[#b4f83a] bg-[#b4f83a] font-semibold text-[#11140b]':'border-[hsl(var(--border))] bg-[hsl(var(--background))] hover:border-[#b4f83a]'}`} data-testid={`button-booking-date-${value}`}><span className="block">{dateLabel(day)}</span><span className="mt-1 block opacity-70">{value}</span></button>;})}</div></FormControl><FormMessage/></FormItem>}/>
      <FormField control={form.control} name="time" render={({field})=><FormItem className="form-label md:col-span-2"><FormLabel>Время</FormLabel><FormControl><div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-5 sm:grid-cols-10" role="group" aria-label="Выберите время визита" data-testid="group-booking-times">{Array.from({length:10},(_,i)=>`${String(i+10).padStart(2,'0')}:00`).map((slot)=><button key={slot} type="button" aria-pressed={field.value===slot} onClick={()=>field.onChange(slot)} className={`rounded-xl border px-3 py-3 text-sm transition-colors ${field.value===slot?'border-[#b4f83a] bg-[#b4f83a] font-semibold text-[#11140b]':'border-[hsl(var(--border))] bg-[hsl(var(--background))] hover:border-[#b4f83a]'}`} data-testid={`button-booking-time-${slot.replace(':','-')}`}>{slot}</button>)}</div></FormControl><FormMessage/></FormItem>}/>
      <FormField control={form.control} name="name" render={({field})=><FormItem className="form-label"><FormLabel>Имя</FormLabel><FormControl><input className="form-input mt-2" autoComplete="name" {...field} data-testid="input-booking-name"/></FormControl><FormMessage/></FormItem>}/>
      <FormField control={form.control} name="phone" render={({field})=><FormItem className="form-label"><FormLabel>Российский номер телефона</FormLabel><FormControl><input className="form-input mt-2" type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 900 000-00-00" {...field} data-testid="input-booking-phone"/></FormControl><FormMessage/></FormItem>}/>
      <div className="md:col-span-2"><button className="button-primary" type="submit" data-testid="button-submit-booking">Сохранить демо-заявку <ArrowRight size={16}/></button><p className="mt-3 text-xs text-[hsl(var(--muted-foreground))]">Даты — следующие 7 рабочих дней без выходных. Слоты с 10:00 до 19:00. Демо-заявка и контакты сохраняются только в браузере.</p></div>
    </form></Form></main>;
}
export function OrderAcceptedPage() {
  const { orderId }=useParams();const {orders}=useStore();const order=orders.find((o)=>o.id===orderId);
  return <main className={wrap}><Seo title="Заказ принят — ВелоДвиж Омск" description="Демонстрационный заказ сохранён на вашем устройстве. Проверьте номер и состав заказа."/><section className={`${panel} mx-auto flex max-w-2xl flex-col items-center py-14 text-center`}><Check className="text-[#b4f83a]" size={42}/><p className="eyebrow mt-5">Демо-заказ сохранён</p><h1 className="display-heading mt-3 text-4xl sm:text-5xl">Спасибо, {order?.name || 'что выбрали нас'}.</h1><p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Оплата не выполнялась. Заказ хранится только в этом браузере.</p><div className="mt-7 rounded-xl bg-[hsl(var(--secondary))] px-6 py-4"><span className="block text-xs text-[hsl(var(--muted-foreground))]">Номер заказа</span><strong className="mt-1 block text-xl" data-testid="text-order-number">{order?.id || 'Заказ не найден на этом устройстве'}</strong></div>{order&&<div className="mt-4 grid gap-1 text-sm" data-testid="text-order-delivery"><p>Итого: {rub(order.total)} · {order.items.reduce((n,x)=>n+x.quantity,0)} поз.</p><p>Район: {order.district}</p><p>Адрес: {order.address}</p></div>}<Link to="/catalog" className="button-primary mt-7" data-testid="link-order-catalog">Вернуться в каталог</Link></section></main>;
}
export function BookingConfirmedPage() {
  const {requestId}=useParams();const {bookings}=useStore();const record=bookings.find((b)=>b.id===requestId);
  return <main className={wrap}><Seo title="Заявка в мастерскую сохранена — ВелоДвиж Омск" description="Подтверждение демонстрационной записи на обслуживание велосипеда в Омске."/><section className={`${panel} mx-auto flex max-w-2xl flex-col items-center py-14 text-center`}><Check className="text-[#b4f83a]" size={42}/><p className="eyebrow mt-5">Демо-запись сохранена</p><h1 className="display-heading mt-3 text-4xl sm:text-5xl">Заявка в мастерскую.</h1><p className="mt-4 text-sm text-[hsl(var(--muted-foreground))]">Отправки на сервер не было — данные сохранены локально.</p><div className="mt-7 rounded-xl bg-[hsl(var(--secondary))] px-6 py-4"><span className="block text-xs text-[hsl(var(--muted-foreground))]">Номер заявки</span><strong className="mt-1 block text-xl" data-testid="text-booking-number">{record?.id || 'Заявка не найдена на этом устройстве'}</strong></div>{record&&<p className="mt-4 text-sm">{record.service} · {record.date} · {record.time}</p>}<Link to="/service" className="button-primary mt-7" data-testid="link-confirmed-service">К услугам мастерской</Link></section></main>;
}
