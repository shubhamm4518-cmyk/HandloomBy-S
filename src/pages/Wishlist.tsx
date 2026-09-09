import React from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../contexts/ShopContext';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export const Wishlist: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  const handleMoveToBag = (product: any) => {
    addToCart(product, 1);
    toggleWishlist(product); // Remove from wishlist once added to bag
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6 font-sans">
        <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 mx-auto">
          <Heart className="w-10 h-10 text-brand-500" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Your Wishlist is Empty</h1>
        <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed font-light">
          Your wishlist is empty! Heart your favorite crochet keychains, adorable amigurumi, and custom bouquets to save them for later.
        </p>
        <Link
          to="/products"
          className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm px-6 py-3 rounded-full inline-block cursor-pointer transition-colors"
        >
          Browse All Creations
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans" id="wishlist-page">
      <h1 className="text-3xl font-serif font-bold text-gray-950">Your Wishlist ({wishlist.length})</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {wishlist.map((product) => {
          const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-sm border border-brand-100 overflow-hidden flex flex-col justify-between"
              id={`wishlist-product-${product.id}`}
            >
              {/* Product Image */}
              <div className="relative aspect-square overflow-hidden bg-brand-50">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
                
                {product.discount > 0 && (
                  <span className="absolute top-3 left-3 bg-brand-600 text-white font-mono text-xs font-bold px-2 py-0.5 rounded">
                    {product.discount}% OFF
                  </span>
                )}

                <button
                  onClick={() => toggleWishlist(product)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white/95 rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 hover:shadow shadow-sm cursor-pointer transition-colors"
                  title="Remove from Wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Product details */}
              <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-brand-600 font-mono text-[10px] uppercase tracking-wider font-bold">
                    {product.category.replace('-', ' ')}
                  </span>
                  <Link to={`/product/${product.id}`} className="font-serif font-bold text-gray-900 block text-base hover:text-brand-600 transition-colors line-clamp-1">
                    {product.title}
                  </Link>
                  <div className="flex items-baseline gap-2 pt-1 font-mono">
                    <span className="text-base font-bold text-gray-950">₹{discountedPrice}</span>
                    {product.discount > 0 && (
                      <span className="text-xs text-gray-400 line-through">₹{product.price}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-brand-50 mt-auto">
                  <button
                    onClick={() => handleMoveToBag(product)}
                    disabled={product.stock <= 0}
                    className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer ${product.stock > 0 ? 'bg-brand-600 hover:bg-brand-700 text-white hover:shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {product.stock <= 0 ? 'Out of stock' : 'Add to Shopping Bag'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
