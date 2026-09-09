import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, getDocs, collection, query, where, addDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product, Review } from '../types';
import { useShop } from '../contexts/ShopContext';
import { useAuth } from '../contexts/AuthContext';
import { ProductCard } from './Home';
import { Star, Heart, ShoppingCart, Share2, Shield, Truck, RefreshCw, Send, CheckCircle } from 'lucide-react';
import { DEFAULT_PRODUCTS, DEFAULT_REVIEWS } from '../data';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useShop();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Interaction State
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [buyQty, setBuyQty] = useState(1);
  const [shareCopied, setShareCopied] = useState(false);

  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!id) return;
      setLoading(true);
      try {
        // 1. Fetch main product
        let prodDoc;
        try {
          prodDoc = await getDoc(doc(db, 'products', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `products/${id}`);
          return;
        }
        let selectedProduct: Product | null = null;

        if (prodDoc.exists()) {
          selectedProduct = { id: prodDoc.id, ...prodDoc.data() } as Product;
        } else {
          // Fallback to local default data
          const localProd = DEFAULT_PRODUCTS.find((p) => p.id === id);
          if (localProd) selectedProduct = localProd;
        }

        if (!selectedProduct) {
          setProduct(null);
          setLoading(false);
          return;
        }

        setProduct(selectedProduct);
        setActiveImageIndex(0);
        setBuyQty(1);

        // 2. Fetch Reviews from DB
        const reviewsQuery = query(collection(db, 'reviews'), where('productId', '==', id));
        let reviewsSnap;
        try {
          reviewsSnap = await getDocs(reviewsQuery);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'reviews');
          return;
        }
        let currentReviews: Review[] = [];

        if (reviewsSnap && !reviewsSnap.empty) {
          reviewsSnap.forEach((doc) => {
            currentReviews.push({ id: doc.id, ...doc.data() } as Review);
          });
        } else {
          // Fallback static reviews for this product
          currentReviews = DEFAULT_REVIEWS.filter((r) => r.productId === id);
        }
        setReviews(currentReviews);

        // 3. Fetch Related Products
        const relatedQuery = query(
          collection(db, 'products'),
          where('category', '==', selectedProduct.category)
        );
        let relatedSnap;
        try {
          relatedSnap = await getDocs(relatedQuery);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'products');
          return;
        }
        let relatedList: Product[] = [];

        if (relatedSnap && !relatedSnap.empty) {
          relatedSnap.forEach((docSnap) => {
            if (docSnap.id !== id) {
              relatedList.push({ id: docSnap.id, ...docSnap.data() } as Product);
            }
          });
        } else {
          relatedList = DEFAULT_PRODUCTS.filter(
            (p) => p.category === selectedProduct?.category && p.id !== id
          );
        }
        setRelatedProducts(relatedList.slice(0, 4));

      } catch (err) {
        console.error('Error fetching product details:', err);
        // Fallback robust recovery
        const local = DEFAULT_PRODUCTS.find((p) => p.id === id);
        if (local) {
          setProduct(local);
          setReviews(DEFAULT_REVIEWS.filter((r) => r.productId === id));
          setRelatedProducts(DEFAULT_PRODUCTS.filter((p) => p.category === local.category && p.id !== id).slice(0, 4));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4 font-sans">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-sm font-mono text-gray-500">Retrieving handcrafted crochet creation...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4 font-sans">
        <h2 className="text-2xl font-serif font-bold text-gray-900">Creation not found</h2>
        <p className="text-sm text-gray-500">The product you are trying to view is unavailable or doesn't exist.</p>
        <Link to="/products" className="bg-brand-600 text-white px-6 py-2 rounded-full inline-block text-sm font-semibold">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const handleShare = async () => {
    const shareData = {
      title: product.title,
      text: `Check out this beautiful crochet creation: ${product.title}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (e) {
        console.log('Share canceled or failed', e);
      }
    } else {
      // Fallback: Copy to Clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 3000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  };

  const handleAddToCartAndQty = () => {
    addToCart(product, buyQty);
  };

  const handleBuyNow = () => {
    addToCart(product, buyQty);
    navigate('/cart');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!newComment.trim()) return;

    setReviewSubmitting(true);
    try {
      const reviewObj: Omit<Review, 'id'> = {
        productId: product.id,
        userId: user.uid,
        userName: profile?.displayName || 'Anonymous customer',
        rating: newRating,
        comment: newComment.trim(),
        createdAt: new Date().toISOString(),
      };

      // 1. Save to DB
      try {
        await addDoc(collection(db, 'reviews'), reviewObj);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'reviews');
      }

      // 2. Append local reviews
      const updatedReviews = [
        ...reviews,
        { id: Math.random().toString(), ...reviewObj } as Review,
      ];
      setReviews(updatedReviews);

      // 3. Re-calculate rating
      const totalRatingVal = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = parseFloat((totalRatingVal / updatedReviews.length).toFixed(1));

      // 4. Update product in DB
      const productRef = doc(db, 'products', product.id);
      try {
        await updateDoc(productRef, {
          rating: averageRating,
          reviewCount: updatedReviews.length,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
      }

      // Update local product state
      setProduct({
        ...product,
        rating: averageRating,
        reviewCount: updatedReviews.length,
      });

      setNewComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 5000);
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Derive reviews breakdown
  const starBreakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, percentage };
  });

  const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16 font-sans" id="product-details-container">
      {/* Upper breadcrumb */}
      <div className="text-xs text-gray-500 font-mono flex items-center gap-2">
        <Link to="/" className="hover:text-brand-600">HOME</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-brand-600">CATALOG</Link>
        <span>/</span>
        <span className="text-brand-700 capitalize">{product.category.replace('-', ' ')}</span>
      </div>

      {/* Main product visual stage & transactional details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Col: Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-brand-50 border border-brand-100 rounded-2xl overflow-hidden relative">
            <img
              src={product.images[activeImageIndex]}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 bg-brand-600 text-white font-mono text-sm font-bold px-3 py-1.5 rounded-lg shadow">
                {product.discount}% DISCOUNT
              </span>
            )}
          </div>

          {/* Thumbnails row */}
          {product.images.length > 1 && (
            <div className="flex gap-4">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-xl bg-brand-50 border overflow-hidden cursor-pointer ${activeImageIndex === idx ? 'border-brand-600 ring-2 ring-brand-100' : 'border-brand-100 hover:border-brand-300'}`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-brand-600 font-mono text-xs uppercase tracking-wider font-bold">
              {product.category.replace('-', ' ')} Collection
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-950 leading-tight">
              {product.title}
            </h1>

            {/* Rating Stars Summary */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4.5 h-4.5 ${product.rating >= star ? 'fill-current' : 'text-gray-200'}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-900 font-bold font-mono">{product.rating}★</span>
              <span className="text-gray-300">|</span>
              <a href="#reviews-block" className="text-xs text-brand-600 hover:underline font-medium">
                {reviews.length} customer reviews
              </a>
            </div>
          </div>

          <hr className="border-brand-50" />

          {/* Price details */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold font-mono text-brand-950">₹{discountedPrice}</span>
              {product.discount > 0 && (
                <span className="text-lg text-gray-400 line-through font-mono">₹{product.price}</span>
              )}
            </div>
            {product.discount > 0 && (
              <p className="text-xs text-accent-600 font-mono font-bold">
                ✓ Save ₹{product.price - discountedPrice} ({product.discount}% off)
              </p>
            )}
            <p className="text-xs text-gray-400 font-light mt-1">Inclusive of all local handloom taxes</p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed font-light">
            {product.description}
          </p>

          {/* Available Quantity selector & Buttons */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-6">
              <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider">Quantity</span>
              {product.stock <= 0 ? (
                <span className="text-red-600 font-bold font-mono text-sm">OUT OF STOCK</span>
              ) : (
                <div className="flex items-center border border-brand-200 rounded-full py-1 px-3 bg-brand-50/50">
                  <button
                    onClick={() => setBuyQty(Math.max(1, buyQty - 1))}
                    className="w-8 h-8 font-bold text-gray-600 hover:text-brand-600 text-lg cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-bold font-mono text-gray-900">{buyQty}</span>
                  <button
                    onClick={() => setBuyQty(Math.min(product.stock, buyQty + 1))}
                    className="w-8 h-8 font-bold text-gray-600 hover:text-brand-600 text-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>
              )}

              {/* Stock count */}
              {product.stock > 0 && (
                <span className={`text-xs font-mono ${product.stock <= 5 ? 'text-amber-500 font-bold animate-pulse' : 'text-gray-400'}`}>
                  {product.stock <= 5 ? `Only ${product.stock} pieces left in stock!` : `${product.stock} pieces available`}
                </span>
              )}
            </div>

            {/* CTA action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                onClick={handleAddToCartAndQty}
                disabled={product.stock <= 0}
                className={`flex-1 py-3 px-6 rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${product.stock > 0 ? 'bg-white border-2 border-brand-600 text-brand-700 hover:bg-brand-50' : 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'}`}
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Shopping Bag
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className={`flex-1 py-3 px-6 rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${product.stock > 0 ? 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
              >
                Buy Creator Piece Now
              </button>
            </div>
          </div>

          {/* Quick Info & Share */}
          <div className="pt-4 border-t border-brand-50 flex flex-wrap justify-between items-center gap-4 text-xs font-mono">
            <div className="flex gap-4">
              <button
                onClick={() => toggleWishlist(product)}
                className="flex items-center gap-1.5 text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                {isInWishlist(product.id) ? 'On Wishlist' : 'Save to Wishlist'}
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 text-gray-500 hover:text-brand-600 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                {shareCopied ? 'Link Copied!' : 'Share Creation'}
              </button>
            </div>

            <div className="text-gray-400">
              Product ID: <span className="font-semibold text-gray-600">{product.id}</span>
            </div>
          </div>

          {/* Logistics Trust Indicators */}
          <div className="grid grid-cols-3 gap-2 bg-brand-50 p-4 rounded-xl text-[10px] sm:text-xs font-medium text-gray-600 border border-brand-100">
            <div className="flex flex-col items-center text-center p-1 space-y-1 border-r border-brand-100/50">
              <Truck className="w-5 h-5 text-brand-600" />
              <span className="font-bold">Premium Dispatch</span>
              <span className="text-[9px] text-gray-400 font-light">Takes 3-5 days</span>
            </div>
            <div className="flex flex-col items-center text-center p-1 space-y-1 border-r border-brand-100/50">
              <Shield className="w-5 h-5 text-brand-600" />
              <span className="font-bold">Secure Delivery</span>
              <span className="text-[9px] text-gray-400 font-light">Sealed Transit</span>
            </div>
            <div className="flex flex-col items-center text-center p-1 space-y-1">
              <RefreshCw className="w-5 h-5 text-brand-600" />
              <span className="font-bold">Direct Return</span>
              <span className="text-[9px] text-gray-400 font-light">Damaged exchange</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications Bento Block */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl border border-brand-100 shadow-sm space-y-6">
        <h3 className="text-lg font-serif font-bold text-gray-900 border-b border-brand-50 pb-3">
          Weaver Specifications & Loom Origin
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {Object.entries(product.specifications).map(([key, value]) => (
            <div key={key} className="flex justify-between items-center py-2 border-b border-brand-50 text-sm">
              <span className="text-gray-400 font-mono text-xs uppercase tracking-wider">{key}</span>
              <span className="font-semibold text-gray-900 text-right max-w-xs">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews Section with statistical rating breakdowns and input forms */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8" id="reviews-block">
        {/* Statistics Breakdown Column */}
        <div className="space-y-6">
          <h3 className="text-xl font-serif font-bold text-gray-900">Artisan Feedback</h3>
          <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-4xl font-bold font-mono text-gray-950">{product.rating}</span>
              <div>
                <span className="text-xs font-mono font-bold text-gray-400 block">AVERAGE SCORE</span>
                <div className="flex text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${product.rating >= star ? 'fill-current' : 'text-gray-200'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Stars Progress bars */}
            <div className="space-y-2 pt-2 border-t border-brand-50">
              {starBreakdown.map((row) => (
                <div key={row.star} className="flex items-center gap-3 text-xs">
                  <span className="w-10 text-gray-400 font-mono font-bold shrink-0">{row.star} Star</span>
                  <div className="flex-1 bg-brand-50 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-400 h-full rounded-full"
                      style={{ width: `${row.percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-gray-400 font-mono shrink-0">{row.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Review form */}
          <div className="bg-brand-50 p-6 rounded-2xl border border-brand-100 space-y-4">
            <h4 className="font-serif font-bold text-gray-950 text-base">Write a Review</h4>
            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-gray-400 uppercase">Set Score</label>
                  <div className="flex gap-1.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewRating(star)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                        title={`${star} Stars`}
                      >
                        <Star className={`w-6 h-6 ${newRating >= star ? 'fill-current' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-gray-400 uppercase">Commentary</label>
                  <textarea
                    rows={4}
                    placeholder="Describe weave texture, coloring, and packaging..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    required
                    className="w-full bg-white border border-brand-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-gray-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm py-2 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {reviewSubmitting ? 'Submitting...' : 'Post Review'}
                </button>

                {reviewSuccess && (
                  <div className="flex items-center gap-1.5 text-xs text-accent-700 font-mono animate-pulse">
                    <CheckCircle className="w-4 h-4" />
                    Review appended successfully!
                  </div>
                )}
              </form>
            ) : (
              <div className="text-center p-4 space-y-3">
                <p className="text-xs text-gray-500 leading-relaxed font-light">
                  Please sign in to your customer account to rate this handcrafted piece.
                </p>
                <Link
                  to="/login"
                  className="bg-white text-brand-600 hover:text-brand-800 border border-brand-200 font-semibold text-xs py-1.5 px-4 rounded-full shadow-xs inline-block"
                >
                  Sign In / Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Individual Comments Column */}
        <div className="lg:col-span-2 space-y-6">
          <h4 className="font-serif font-bold text-gray-900 text-base border-b border-brand-50 pb-2">
            Comments ({reviews.length})
          </h4>

          {reviews.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-2xl border border-brand-100 font-light text-sm text-gray-500 italic">
              Be the first to rate this loom masterwork!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-white p-5 rounded-2xl border border-brand-100 shadow-sm space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-950 font-serif">{rev.userName}</span>
                    <span className="text-gray-400 font-mono">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${rev.rating >= star ? 'fill-current' : 'text-gray-200'}`}
                      />
                    ))}
                  </div>

                  <p className="text-sm text-gray-600 leading-relaxed font-light">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products carousel */}
      {relatedProducts.length > 0 && (
        <section className="space-y-8 border-t border-brand-100 pt-16">
          <div className="text-center sm:text-left space-y-1">
            <span className="text-brand-600 font-mono text-xs uppercase tracking-wider font-bold">Related Creations</span>
            <h3 className="text-2xl font-serif font-bold text-gray-950">You May Also Appreciate</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                isInWishlist={isInWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
