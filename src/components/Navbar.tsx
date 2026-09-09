import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, Heart, User, Menu, X, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useShop } from '../contexts/ShopContext';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const { cartCount, wishlist } = useShop();
  const { user, profile, logout, toggleAdminRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setProfileDropdownOpen(false);
      navigate('/');
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-brand-600 font-semibold' : 'text-gray-700 hover:text-brand-600';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur shadow-sm border-b border-brand-100 font-sans" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/store" className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-mono font-bold text-sm shadow-md border border-brand-500 animate-pulse">
              HBS
            </div>
            <span className="text-2xl font-serif font-bold text-brand-900 tracking-wide hidden sm:inline-block">
              Handloom<span className="text-brand-500 font-sans font-light">ByShravani</span>
            </span>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-lg relative hidden md:block">
            <input
              type="text"
              placeholder="Search crochet keychains, hair clips, bouquets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-brand-50 border border-brand-200 rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-white transition-all text-gray-800"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-500 hover:text-brand-700 cursor-pointer"
              title="Search store"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Desktop Navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <Link to="/store" className={isActive('/store')}>Home</Link>
            <Link to="/products" className={isActive('/products')}>Shop All</Link>
            <Link to="/faq" className={isActive('/faq')}>FAQs</Link>
            <Link to="/contact" className={isActive('/contact')}>Contact</Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-4 shrink-0">
            {/* Search toggler for mobile */}
            <Link to="/products" className="md:hidden text-gray-700 hover:text-brand-600" title="Search products">
              <Search className="w-5.5 h-5.5" />
            </Link>

            {/* Wishlist Link */}
            <Link to="/wishlist" className="relative text-gray-700 hover:text-brand-600 p-1" title="My Wishlist">
              <Heart className="w-5.5 h-5.5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold animate-bounce">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Link */}
            <Link to="/cart" className="relative text-gray-700 hover:text-brand-600 p-1" title="My Shopping Cart">
              <ShoppingBag className="w-5.5 h-5.5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-4.5 h-4.5 bg-brand-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile / Admin portal */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-1 text-gray-700 hover:text-brand-600 font-medium text-sm focus:outline-none cursor-pointer"
                    title="User Account"
                  >
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 border border-brand-200 flex items-center justify-center font-bold">
                      {profile?.displayName?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <ChevronDown className="w-4 h-4 hidden sm:inline" />
                  </button>

                  {/* Profile Dropdown */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-400">Signed in as</p>
                        <p className="font-semibold text-sm text-gray-800 truncate">{profile?.displayName}</p>
                        <p className="text-xs text-brand-600 font-mono mt-0.5 uppercase tracking-wide">
                          Role: {profile?.role}
                        </p>
                      </div>

                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-brand-50"
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        My Profile & Orders
                      </Link>

                      {profile?.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-brand-700 font-semibold hover:bg-brand-50 border-t border-b border-brand-50 bg-brand-50/50"
                        >
                          <Settings className="w-4 h-4 text-brand-500" />
                          Admin Panel
                        </Link>
                      )}

                      {/* Super Tester Mode Toggle */}
                      <button
                        onClick={() => {
                          toggleAdminRole();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-accent-700 hover:bg-accent-50 text-left font-mono"
                      >
                        <Settings className="w-3.5 h-3.5 text-accent-500" />
                        [Test] Toggle Role ({profile?.role})
                      </button>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left cursor-pointer border-t border-gray-100 mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Mobile Burger toggler */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden text-gray-700 hover:text-brand-600 p-1"
              title="Open menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Expansion */}
        <form onSubmit={handleSearchSubmit} className="mt-3 relative md:hidden">
          <input
            type="text"
            placeholder="Search for crochet keychains, bouquets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-brand-50 border border-brand-200 rounded-full py-2 pl-4 pr-10 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-gray-800"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-500 hover:text-brand-700 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-brand-50 border-t border-brand-100 py-4 px-6 space-y-3 overflow-hidden shadow-inner font-medium text-sm"
          >
            <Link
              to="/store"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-gray-800 hover:text-brand-600 border-b border-gray-100"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-gray-800 hover:text-brand-600 border-b border-gray-100"
            >
              Shop All
            </Link>
            <Link
              to="/faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-gray-800 hover:text-brand-600 border-b border-gray-100"
            >
              FAQs
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-gray-800 hover:text-brand-600 border-b border-gray-100"
            >
              Contact Us
            </Link>

            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-brand-700 font-semibold border-b border-gray-100"
                >
                  My Profile & Orders
                </Link>
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-brand-900 font-bold border-b border-brand-200 bg-brand-100/50 px-2 rounded"
                  >
                    Admin Control Panel
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left py-2 text-red-600 font-semibold cursor-pointer"
                >
                  Log Out
                </button>
              </>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
