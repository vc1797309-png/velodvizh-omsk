import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import type { Product } from '../data/products';

export const STORE_KEYS = {
  cart: 'velodvizh:cart:v1',
  favorites: 'velodvizh:favorites:v1',
  compare: 'velodvizh:compare:v1',
  orders: 'velodvizh:demo-orders:v1',
  bookings: 'velodvizh:demo-bookings:v1',
} as const;
export type CartLine = { productId: string; quantity: number };
export type DemoOrder = { id: string; createdAt: string; name: string; phone: string; district: string; address: string; items: CartLine[]; subtotal: number; discount: number; delivery: number; total: number };
export type DemoBooking = { id: string; createdAt: string; name: string; phone: string; service: string; date: string; time: string };
type StoreContextValue = {
  cart: CartLine[]; favorites: string[]; compare: string[]; orders: DemoOrder[]; bookings: DemoBooking[];
  addToCart: (product: Product) => void; setQuantity: (id: string, quantity: number) => void; removeFromCart: (id: string) => void; clearCart: () => void;
  toggleFavorite: (product: Product) => void; toggleCompare: (product: Product) => void; saveOrder: (order: DemoOrder) => void; saveBooking: (booking: DemoBooking) => void;
};
function read<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    if (validate(value)) return value;
    localStorage.removeItem(key);
    toast.error('Повреждённые локальные данные очищены');
    return fallback;
  } catch {
    try { localStorage.removeItem(key); } catch { /* storage may be unavailable */ }
    toast.error('Не удалось прочитать сохранённые данные; начато с пустого списка');
    return fallback;
  }
}
const validIds = (x: unknown): x is string[] => Array.isArray(x) && x.every((v) => typeof v === 'string');
const validCart = (x: unknown): x is CartLine[] => Array.isArray(x) && x.every((v) => v && typeof v.productId === 'string' && Number.isInteger(v.quantity) && v.quantity > 0 && v.quantity <= 99);
const validOrders = (x: unknown): x is DemoOrder[] => Array.isArray(x) && x.every((v) => v && typeof v.id === 'string' && typeof v.createdAt === 'string' && typeof v.name === 'string' && typeof v.phone === 'string' && typeof v.district === 'string' && typeof v.address === 'string' && v.address.trim().length >= 5 && validCart(v.items) && Number.isFinite(v.subtotal) && Number.isFinite(v.discount) && Number.isFinite(v.delivery) && Number.isFinite(v.total));
const validBookings = (x: unknown): x is DemoBooking[] => Array.isArray(x) && x.every((v) => v && typeof v.id === 'string' && typeof v.createdAt === 'string' && typeof v.name === 'string' && typeof v.phone === 'string' && typeof v.service === 'string' && typeof v.date === 'string' && typeof v.time === 'string');
function usePersisted<T>(key: string, fallback: T, validate: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => read(key, fallback, validate));
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { toast.error('Не удалось сохранить данные на этом устройстве'); } }, [key, value]);
  return [value, setValue] as const;
}
const StoreContext = createContext<StoreContextValue | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = usePersisted(STORE_KEYS.cart, [], validCart);
  const [favorites, setFavorites] = usePersisted(STORE_KEYS.favorites, [], validIds);
  const [compare, setCompare] = usePersisted(STORE_KEYS.compare, [], validIds);
  const [orders, setOrders] = usePersisted(STORE_KEYS.orders, [], validOrders);
  const [bookings, setBookings] = usePersisted(STORE_KEYS.bookings, [], validBookings);
  const api = useMemo<StoreContextValue>(() => ({
    cart, favorites, compare, orders, bookings,
    addToCart(product) { setCart((old) => { const found = old.find((item) => item.productId === product.id); return found ? old.map((item) => item.productId === product.id ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item) : [...old, { productId: product.id, quantity: 1 }]; }); toast.success('Добавлено в корзину'); },
    setQuantity(id, quantity) { setCart((old) => old.map((item) => item.productId === id ? { ...item, quantity: Math.max(1, Math.min(99, Math.floor(quantity) || 1)) } : item)); },
    removeFromCart(id) { setCart((old) => old.filter((item) => item.productId !== id)); toast.success('Товар удалён из корзины'); },
    clearCart() { setCart([]); },
    toggleFavorite(product) { const active = favorites.includes(product.id); setFavorites((old) => active ? old.filter((id) => id !== product.id) : [...old, product.id]); toast.success(active ? 'Удалено из избранного' : 'Добавлено в избранное'); },
    toggleCompare(product) { const active = compare.includes(product.id); if (!active && compare.length >= 4) { toast.error('В сравнении может быть не больше 4 товаров'); return; } setCompare((old) => active ? old.filter((id) => id !== product.id) : [...old, product.id]); toast.success(active ? 'Удалено из сравнения' : 'Добавлено к сравнению'); },
    saveOrder(order) { setOrders((old) => [order, ...old]); },
    saveBooking(booking) { setBookings((old) => [booking, ...old]); },
  }), [cart, favorites, compare, orders, bookings, setCart, setFavorites, setCompare, setOrders, setBookings]);
  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}
export function useStore() { const value = useContext(StoreContext); if (!value) throw new Error('useStore must be used within StoreProvider'); return value; }
