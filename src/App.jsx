import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout components (always loaded)
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Public pages (always loaded — critical path)
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

// Lazy-loaded pages (loaded on demand)
const Cart = lazy(() => import('./pages/Cart'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ManageCategories = lazy(() => import('./pages/admin/ManageCategories'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));

function LazyWrapper({ children }) {
  return (
    <Suspense fallback={<LoadingSpinner fullPage />}>
      {children}
    </Suspense>
  );
}

function AppLayout({ children, showFooter = true }) {
  return (
    <>
      <Header />
      {children}
      {showFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<AppLayout><Home /></AppLayout>} />
            <Route path="/category/:id" element={<AppLayout><CategoryPage /></AppLayout>} />
            <Route path="/product/:id" element={<AppLayout><ProductDetail /></AppLayout>} />
            <Route path="/login" element={<AppLayout showFooter={false}><Login /></AppLayout>} />

            {/* Protected Routes (require login) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/cart" element={
                <AppLayout>
                  <LazyWrapper><Cart /></LazyWrapper>
                </AppLayout>
              } />
              <Route path="/order-success/:id" element={
                <AppLayout showFooter={false}>
                  <LazyWrapper><OrderSuccess /></LazyWrapper>
                </AppLayout>
              } />
            </Route>

            {/* Admin Routes (require admin role) */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={
                <LazyWrapper>
                  <><Header /><AdminLayout /></>
                </LazyWrapper>
              }>
                <Route index element={<LazyWrapper><Dashboard /></LazyWrapper>} />
                <Route path="categories" element={<LazyWrapper><ManageCategories /></LazyWrapper>} />
                <Route path="products" element={<LazyWrapper><ManageProducts /></LazyWrapper>} />
                <Route path="orders" element={<LazyWrapper><ManageOrders /></LazyWrapper>} />
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<AppLayout showFooter={false}><NotFound /></AppLayout>} />
          </Routes>
          <SpeedInsights />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
