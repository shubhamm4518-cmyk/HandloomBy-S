import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product, Category } from '../types';
import { useShop } from '../contexts/ShopContext';
import { ProductCard } from './Home';
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { DEFAULT_PRODUCTS, DEFAULT_CATEGORIES } from '../data';

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);

  const { addToCart, toggleWishlist, isInWishlist } = useShop();

  // Sync state with URL params on load
  useEffect(() => {
    const qParam = searchParams.get('q');
    const catParam = searchParams.get('category');
    if (qParam !== null) setSearchTerm(qParam);
    if (catParam !== null) setSelectedCategory(catParam);
  }, [searchParams]);

  // Fetch Firestore Database
  useEffect(() => {
    const loadCatalog = async () => {
      try {
        let prodSnap;
        try {
          prodSnap = await getDocs(collection(db, 'products'));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'products');
          return;
        }

        let catSnap;
        try {
          catSnap = await getDocs(collection(db, 'categories'));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'categories');
          return;
        }

        if (prodSnap && !prodSnap.empty) {
          const prods: Product[] = [];
          prodSnap.forEach((doc) => prods.push({ id: doc.id, ...doc.data() } as Product));
          setProducts(prods);
        } else {
          setProducts(DEFAULT_PRODUCTS);
        }

        if (catSnap && !catSnap.empty) {
          const cats: Category[] = [];
          catSnap.forEach((doc) => cats.push({ id: doc.id, ...doc.data() } as Category));
          setCategories(cats);
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }
      } catch (err) {
        console.error('Error fetching catalog data:', err);
        setProducts(DEFAULT_PRODUCTS);
        setCategories(DEFAULT_CATEGORIES);
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, []);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setMaxPrice(10000);
    setSortBy('featured');
    setOnlyInStock(false);
    setMinRating(0);
    setSearchParams({});
  };

  // Filter & Sort Logic
  const filteredProducts = products
    .filter((product) => {
      // 1. Category Filter
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      // 2. Search Term Filter
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const matchesTitle = product.title.toLowerCase().includes(search);
        const matchesDesc = product.description.toLowerCase().includes(search);
        const matchesSpec = Object.values(product.specifications).some((val) =>
          String(val).toLowerCase().includes(search)
        );
        if (!matchesTitle && !matchesDesc && !matchesSpec) return false;
      }
      // 3. Price Filter (discounted price)
      const discountedPrice = product.price * (1 - product.discount / 100);
      if (discountedPrice > maxPrice) {
        return false;
      }
      // 4. In Stock Filter
      if (onlyInStock && product.stock <= 0) {
        return false;
      }
      // 5. Rating Filter
      if (product.rating < minRating) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const discountedA = a.price * (1 - a.discount / 100);
      const discountedB = b.price * (1 - b.discount / 100);

      if (sortBy === 'price-low') {
        return discountedA - discountedB;
      }
      if (sortBy === 'price-high') {
        return discountedB - discountedA;
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      // Default: featured/best seller first
      const valA = (a.isFeatured ? 2 : 0) + (a.isBestSeller ? 1 : 0);
      const valB = (b.isFeatured ? 2 : 0) + (b.isBestSeller ? 1 : 0);
      return valB - valA;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans" id="catalog-page">
      {/* Search & Header Strip */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-brand-100 shadow-sm">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Our Artistry Catalog</h1>
          <p className="text-sm text-gray-500 font-light mt-1">
            Browse and filter through {products.length} bespoke handcrafted crochet creations
          </p>
        </div>

        {/* Live Search Inputs */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search within catalog..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-gray-800"
          />
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4.5 h-4.5" />
        </div>
      </div>

      {/* Main Grid: Filters Sidebar + Grid Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* FILTERS PANEL */}
        <aside className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm h-fit space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-brand-50">
            <h2 className="font-serif font-bold text-gray-950 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-600" /> Filters
            </h2>
            <button
              onClick={handleResetFilters}
              className="text-xs text-brand-600 hover:text-brand-800 flex items-center gap-1 font-mono font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Reset All
            </button>
          </div>

          {/* 1. Category selector */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">Category</h3>
            <div className="space-y-1.5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-gray-700">
                <input
                  type="radio"
                  name="category_filter"
                  checked={selectedCategory === 'all'}
                  onChange={() => {
                    setSelectedCategory('all');
                    setSearchParams({});
                  }}
                  className="accent-brand-600"
                />
                All Categories
              </label>
              {categories.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2 cursor-pointer text-gray-700 capitalize">
                  <input
                    type="radio"
                    name="category_filter"
                    checked={selectedCategory === cat.id}
                    onChange={() => {
                      setSelectedCategory(cat.id);
                      setSearchParams({ category: cat.id });
                    }}
                    className="accent-brand-600"
                  />
                  {cat.name}
                </label>
              ))}
            </div>
          </div>

          {/* 2. Price Range Slider */}
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-mono font-bold text-gray-400">
              <span className="uppercase tracking-wider">Max Price</span>
              <span className="text-brand-600">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="100"
              max="10000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-brand-600 bg-brand-100 h-1.5 rounded-full cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 font-mono">
              <span>₹100</span>
              <span>₹10,000</span>
            </div>
          </div>

          {/* 3. Sort ordering */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">Sort By</h3>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-brand-50/50 border border-brand-100 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-gray-700 font-medium"
            >
              <option value="featured">Featured Masterpieces</option>
              <option value="newest">New Arrivals First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Average Rating</option>
            </select>
          </div>

          {/* 4. Rating filter */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">Minimum Rating</h3>
            <div className="flex gap-1">
              {[0, 3, 4, 4.5].map((rate) => (
                <button
                  key={rate}
                  onClick={() => setMinRating(rate)}
                  className={`flex-1 py-1 px-2 text-xs rounded border text-center transition-all cursor-pointer font-medium font-mono ${minRating === rate ? 'bg-brand-600 border-brand-600 text-white font-semibold' : 'bg-brand-50/50 border-brand-100 text-gray-600 hover:bg-brand-100'}`}
                >
                  {rate === 0 ? 'All' : `${rate}★`}
                </button>
              ))}
            </div>
          </div>

          {/* 5. In-stock checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 font-medium">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-gray-300 accent-brand-600"
              />
              Show Only In Stock
            </label>
          </div>
        </aside>

        {/* PRODUCTS LISTING CONTAINER */}
        <section className="lg:col-span-3 space-y-6">
          {/* Status info bar */}
          <div className="flex justify-between items-center text-xs text-gray-400 font-mono">
            <span>Showing {filteredProducts.length} results</span>
            {selectedCategory !== 'all' && (
              <span className="capitalize text-brand-600 font-bold">
                Category: {selectedCategory.replace('-', ' ')}
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-brand-50 p-4 space-y-4 animate-pulse">
                  <div className="bg-brand-100 aspect-square rounded-xl" />
                  <div className="h-4 bg-brand-100 rounded w-2/3" />
                  <div className="h-3 bg-brand-100 rounded w-5/6" />
                  <div className="h-6 bg-brand-100 rounded w-1/3 pt-2" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-brand-100 shadow-sm space-y-4 max-w-lg mx-auto mt-8">
              <SlidersHorizontal className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="font-serif font-bold text-gray-900 text-lg">No creations found matching filters</h3>
              <p className="text-sm text-gray-500 font-light">
                Try widening your search terms, resetting price ranges, or switching categories.
              </p>
              <button
                onClick={handleResetFilters}
                className="bg-brand-600 hover:bg-brand-700 text-white font-medium text-xs py-2 px-4 rounded-full transition-colors cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  addToCart={addToCart}
                  toggleWishlist={toggleWishlist}
                  isInWishlist={isInWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
