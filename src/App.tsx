import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ShopProvider } from './contexts/ShopContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetails } from './pages/ProductDetails';
import { Cart } from './pages/Cart';
import { Wishlist } from './pages/Wishlist';
import { Checkout } from './pages/Checkout';
import { Profile } from './pages/Profile';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { Contact } from './pages/Contact';
import { FAQPage } from './pages/FAQPage';
import { Gateway } from './pages/Gateway';
import { useEffect } from 'react';
import { seedDatabaseIfEmpty } from './dbInitializer';

function AppContent() {
  const location = useLocation();
  const isGateway = location.pathname === '/';

  return (
    <div className="flex flex-col min-h-screen bg-brand-50 text-brand-900 selection:bg-brand-200">
      {!isGateway && <Navbar />}
      
      {/* Main Application Viewport */}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Gateway />} />
          <Route path="/store" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isGateway && <Footer />}
      {!isGateway && <WhatsAppFloatingButton />}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Seed database on startup if empty
    seedDatabaseIfEmpty();
  }, []);

  return (
    <AuthProvider>
      <ShopProvider>
        <HashRouter>
          <AppContent />
        </HashRouter>
      </ShopProvider>
    </AuthProvider>
  );
}
