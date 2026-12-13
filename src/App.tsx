import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { PageSkeleton } from './components/PageSkeleton';
import { StoreProvider } from './state/StoreContext';
import { CartPage, FavoritesPage, ComparePage, ServicePage, BookingPage, OrderAcceptedPage, BookingConfirmedPage } from './pages/ShopPages';
import { Toaster } from 'sonner';

const Home = lazy(() => import('./pages/Home'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Catalog = lazy(() => import('./pages/Catalog'));
const Product = lazy(() => import('./pages/Product'));
const Cart = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.CartPage })));
const Favorites = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.FavoritesPage })));
const Compare = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.ComparePage })));
const Service = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.ServicePage })));
const Booking = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.BookingPage })));
const OrderAccepted = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.OrderAcceptedPage })));
const BookingConfirmed = lazy(() => import('./pages/ShopPages').then((module) => ({ default: module.BookingConfirmedPage })));
function App() {
  return (
    <StoreProvider><BrowserRouter>
      <Toaster position="bottom-right" richColors closeButton /><Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/service" element={<Service />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/order/accepted/:orderId" element={<OrderAccepted />} />
            <Route path="/booking/confirmed/:requestId" element={<BookingConfirmed />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter></StoreProvider>
  );
}

export default App;
