import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Heart, ShoppingCart, Star, Award, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useShop } from '../contexts/ShopContext';
import { Product, Category, HeroSlide } from '../types';
import { collection, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, DEFAULT_HERO_SLIDES } from '../data';


export const Home: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [loading, setLoading] = useState(true);

  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const navigate = useNavigate();

  // Automatic slide rotation
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev >= heroSlides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides]);

  // Fetch Firestore Data (fallback to seed arrays)
  useEffect(() => {
    const fetchData = async () => {
      try {
        let prodSnapshot;
        try {
          prodSnapshot = await getDocs(collection(db, 'products'));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'products');
          return;
        }

        let catSnapshot;
        try {
          catSnapshot = await getDocs(collection(db, 'categories'));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'categories');
          return;
        }

        let slideSnapshot;
        try {
          slideSnapshot = await getDocs(collection(db, 'hero-slides'));
        } catch (err) {
          console.error("Error fetching hero slides:", err);
        }

        if (prodSnapshot && !prodSnapshot.empty) {
          const prods: Product[] = [];
          prodSnapshot.forEach((docSnap) => {
            prods.push({ id: docSnap.id, ...docSnap.data() } as Product);
          });
          setProducts(prods);
        } else {
          setProducts(DEFAULT_PRODUCTS);
        }

        if (catSnapshot && !catSnapshot.empty) {
          const cats: Category[] = [];
          catSnapshot.forEach((docSnap) => {
            cats.push({ id: docSnap.id, ...docSnap.data() } as Category);
          });
          setCategories(cats);
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }

        if (slideSnapshot && !slideSnapshot.empty) {
          const slides: HeroSlide[] = [];
          slideSnapshot.forEach((docSnap) => {
            slides.push({ id: docSnap.id, ...docSnap.data() } as HeroSlide);
          });
          setHeroSlides(slides);
        } else {
          setHeroSlides(DEFAULT_HERO_SLIDES);
        }
      } catch (err) {
        console.error("Error fetching homepage collections:", err);
        setProducts(DEFAULT_PRODUCTS);
        setCategories(DEFAULT_CATEGORIES);
        setHeroSlides(DEFAULT_HERO_SLIDES);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleNextSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev >= heroSlides.length - 1 ? 0 : prev + 1));
  };

  const handlePrevSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
  };

  // Filter lists
  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 4);
  const bestSellers = products.filter(p => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter(p => p.isNewArrival).slice(0, 4);

  return (
    <div className="space-y-16 pb-16 font-sans overflow-hidden" id="homepage-container">
      {/* 1. Hero Banner Carousel */}
      <section className="relative h-[450px] sm:h-[550px] bg-brand-900 overflow-hidden" id="hero-banner-carousel">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55)), url(${heroSlides[currentSlide]?.image || 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1200&q=80'})` }}
          >
            {heroSlides[currentSlide] && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center text-white space-y-6">
                <motion.span
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-brand-300 font-mono text-xs uppercase tracking-widest bg-brand-900/40 py-1.5 px-3 rounded-full self-start"
                >
                  {heroSlides[currentSlide].subtitle}
                </motion.span>
                <motion.h1
                  initial={{ y: 25, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold leading-tight max-w-3xl"
                >
                  {heroSlides[currentSlide].title}
                </motion.h1>
                <motion.p
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-sm sm:text-base text-brand-100 max-w-2xl font-light leading-relaxed"
                >
                  {heroSlides[currentSlide].description}
                </motion.p>
                <motion.div
                  initial={{ y: 35, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="pt-4"
                >
                  <Link
                    to={heroSlides[currentSlide].link}
                    className="bg-brand-500 hover:bg-brand-400 text-white font-medium px-6 py-3 rounded-full transition-all inline-flex items-center gap-2 hover:gap-3.5 shadow-lg border border-brand-400 cursor-pointer"
                  >
                    {heroSlides[currentSlide].cta}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Carousel controls */}
        {heroSlides.length > 1 && (
          <>
            <button
              onClick={handlePrevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center cursor-pointer transition-colors focus:outline-none"
              title="Previous slide"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center cursor-pointer transition-colors focus:outline-none"
              title="Next slide"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Indicators */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${currentSlide === index ? 'bg-brand-400 w-6' : 'bg-white/55'}`}
                title={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Brand Value Props Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-brand-100 flex items-start gap-4 shadow-sm">
          <div className="p-3.5 rounded-xl bg-brand-50 text-brand-600 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-gray-900 text-lg">100% Handcrafted with Love</h4>
            <p className="text-sm text-gray-500 font-light mt-1">
              Every single piece is intricately hand-knitted stitch-by-stitch with premium, non-allergenic milk cotton yarns.
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-brand-100 flex items-start gap-4 shadow-sm">
          <div className="p-3.5 rounded-xl bg-accent-50 text-accent-600 shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-gray-900 text-lg">Directly Supporting Artisans</h4>
            <p className="text-sm text-gray-500 font-light mt-1">
              Over 85% of each sale proceeds go straight to independent local craftswomen and creators.
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-brand-100 flex items-start gap-4 shadow-sm">
          <div className="p-3.5 rounded-xl bg-yellow-50 text-yellow-600 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-gray-900 text-lg">Beautiful Eco-Safe Wrapping</h4>
            <p className="text-sm text-gray-500 font-light mt-1">
              Our cute accessories are packed in beautiful, gift-ready eco-boxes and shipped securely with high-priority carriers.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Category Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" id="category-showcase">
        <div className="text-center space-y-2">
          <span className="text-brand-600 font-mono text-xs uppercase tracking-widest font-semibold">Craft Collections</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900">Browse by Categories</h2>
          <div className="w-16 h-1 bg-brand-500 mx-auto rounded"></div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="group relative h-40 rounded-2xl overflow-hidden shadow-sm border border-brand-100 hover:shadow-md transition-all flex flex-col justify-end p-4 text-white"
            >
              <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${cat.image})` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-xs text-brand-300 font-mono">Collection</span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-white leading-tight mt-0.5">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left space-y-1">
              <span className="text-brand-600 font-mono text-xs uppercase tracking-widest font-semibold">Our Masterpieces</span>
              <h2 className="text-3xl font-serif font-bold text-gray-900">Featured Creations</h2>
            </div>
            <Link
              to="/products"
              className="text-brand-600 hover:text-brand-800 text-sm font-semibold flex items-center gap-1 group"
            >
              View All Collections
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} addToCart={addToCart} toggleWishlist={toggleWishlist} isInWishlist={isInWishlist} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Banner Highlight */}
      <section className="bg-brand-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-brand-700 font-mono text-xs uppercase tracking-widest font-semibold">Sustainable & Mindful</span>
            <h2 className="text-3.5xl sm:text-4xl font-serif font-bold text-brand-950 leading-tight">
              Bespoke Custom Orders Crafted Specially for You
            </h2>
            <p className="text-gray-600 text-sm sm:text-base leading-relaxed font-light">
              Do you have a unique character, color pattern, or custom flower bouquet design in mind? We customize everything from personalized charms to grand everlasting bouquets with specific letters, designs, and soft palettes.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-accent-500 rounded-full"></span>
                <span className="text-xs font-mono text-gray-700 font-bold">Premium Milk Cotton Yarn</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-accent-500 rounded-full"></span>
                <span className="text-xs font-mono text-gray-700 font-bold">100% Skin-Friendly Fibers</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-accent-500 rounded-full"></span>
                <span className="text-xs font-mono text-gray-700 font-bold">Lovingly Hand-stitched</span>
              </div>
            </div>
            <div className="pt-4">
              <Link
                to="/products"
                className="bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm px-6 py-3 rounded-full inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                Browse All Crochet Items
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80"
              alt="Artisan crochet tools and soft yarn close up"
              className="rounded-2xl shadow-xl w-full object-cover h-80 sm:h-[400px] border border-brand-200"
            />
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-lg border border-brand-100 hidden sm:block">
              <span className="text-3xl font-serif font-bold text-brand-600 block">100%</span>
              <span className="text-[10px] font-mono text-gray-500 font-bold uppercase tracking-wider">Handmade Stitch-by-Stitch</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-1">
            <span className="text-brand-600 font-mono text-xs uppercase tracking-widest font-semibold">Highly Loved</span>
            <h2 className="text-3xl font-serif font-bold text-gray-900">Best Sellers</h2>
            <div className="w-12 h-0.5 bg-brand-500 mx-auto mt-2"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} addToCart={addToCart} toggleWishlist={toggleWishlist} isInWishlist={isInWishlist} />
            ))}
          </div>
        </section>
      )}

      {/* 7. New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left space-y-1">
              <span className="text-brand-600 font-mono text-xs uppercase tracking-widest font-semibold">Fresh Off The Loom</span>
              <h2 className="text-3xl font-serif font-bold text-gray-900">New Arrivals</h2>
            </div>
            <Link
              to="/products"
              className="text-brand-600 hover:text-brand-800 text-sm font-semibold flex items-center gap-1"
            >
              View Newest Additions
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} addToCart={addToCart} toggleWishlist={toggleWishlist} isInWishlist={isInWishlist} />
            ))}
          </div>
        </section>
      )}

      {/* 8. Customer Reviews Carousel */}
      <section className="bg-brand-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <span className="text-brand-400 font-mono text-xs uppercase tracking-widest font-semibold">Testimonials</span>
            <h2 className="text-3xl font-serif font-bold">Shared Customer Stories</h2>
            <div className="w-16 h-1 bg-brand-400 mx-auto rounded"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-brand-900 border border-brand-800 p-8 rounded-2xl space-y-4">
              <div className="flex text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-sm font-light text-brand-200 leading-relaxed italic">
                "The crochet sunflower bouquet is simply breathtaking! The wrapping is incredibly neat and premium. It sits on my study desk and never fails to make me smile. Excellent quality of milk cotton yarn!"
              </p>
              <div>
                <h5 className="font-semibold text-sm">Meera Krishnan</h5>
                <p className="text-[10px] text-brand-400 font-mono">Verified Buyer, Mumbai</p>
              </div>
            </div>
            <div className="bg-brand-900 border border-brand-800 p-8 rounded-2xl space-y-4">
              <div className="flex text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-sm font-light text-brand-200 leading-relaxed italic">
                "Stunning craftsmanship. I ordered 15 custom keychains for my team. The smiley face avocados and protective Nazar eye charms are highly detailed. Everyone was thrilled. Direct WhatsApp support is incredibly friendly."
              </p>
              <div>
                <h5 className="font-semibold text-sm">Abhishek Roy</h5>
                <p className="text-[10px] text-brand-400 font-mono">Verified Buyer, Kolkata</p>
              </div>
            </div>
            <div className="bg-brand-900 border border-brand-800 p-8 rounded-2xl space-y-4">
              <div className="flex text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-sm font-light text-brand-200 leading-relaxed italic">
                "I bought the daisy clips and jasmine ruffled scrunchie. Absolute value for money. The soft yarn is highly premium and does not pull or crease my hair at all. Sits beautifully on the wrist too."
              </p>
              <div>
                <h5 className="font-semibold text-sm">Prisha Deshmukh</h5>
                <p className="text-[10px] text-brand-400 font-mono">Verified Buyer, Pune</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Extracted reusable ProductCard component
export const ProductCard: React.FC<{
  product: Product;
  addToCart: (product: Product, q?: number) => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (id: string) => boolean;
}> = ({ product, addToCart, toggleWishlist, isInWishlist }) => {
  const navigate = useNavigate();
  const originalPrice = product.price;
  const discountedPrice = Math.round(originalPrice * (1 - product.discount / 100));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-brand-100 overflow-hidden group hover:shadow-md transition-all flex flex-col justify-between" id={`product-${product.id}`}>
      {/* Product Image Stage */}
      <div className="relative aspect-square overflow-hidden bg-brand-50 cursor-pointer" onClick={() => navigate(`/product/${product.id}`)}>
        <img
          src={product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Discount tag */}
        {product.discount > 0 && (
          <span className="absolute top-3 left-3 bg-brand-600 text-white font-mono text-xs font-bold px-2 py-1 rounded">
            {product.discount}% OFF
          </span>
        )}

        {/* Stock tag */}
        {product.stock <= 0 ? (
          <span className="absolute top-3 right-3 bg-red-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded">
            OUT OF STOCK
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute top-3 right-3 bg-amber-500 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">
            ONLY {product.stock} LEFT
          </span>
        ) : null}

        {/* Floating Heart / Wishlist toggler */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className="absolute bottom-3 right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 hover:shadow shadow-sm border border-brand-50 cursor-pointer transition-colors"
          title={isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      {/* Details Block */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs text-brand-600 font-mono">
            <span>{product.category.replace('-', ' ').toUpperCase()}</span>
            <span className="flex items-center gap-0.5 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-current" />
              {product.rating}
            </span>
          </div>
          <h3
            className="font-serif font-bold text-gray-900 group-hover:text-brand-600 transition-colors line-clamp-1 text-base cursor-pointer"
            onClick={() => navigate(`/product/${product.id}`)}
          >
            {product.title}
          </h3>
          <p className="text-xs text-gray-500 line-clamp-2 font-light leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action row */}
        <div className="pt-2 border-t border-brand-50 flex items-center justify-between gap-2 mt-auto">
          <div className="flex flex-col">
            <span className="text-base font-bold text-gray-950 font-mono">₹{discountedPrice}</span>
            {product.discount > 0 && (
              <span className="text-xs text-gray-400 line-through font-mono">₹{originalPrice}</span>
            )}
          </div>

          <button
            onClick={() => product.stock > 0 && addToCart(product, 1)}
            disabled={product.stock <= 0}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold shadow-sm transition-all cursor-pointer ${product.stock > 0 ? 'bg-brand-600 hover:bg-brand-700 text-white hover:shadow' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};
