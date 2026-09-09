import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../contexts/ShopContext';
import { Trash2, ShoppingBag, ArrowRight, Ticket, Tag, X } from 'lucide-react';

export const Cart: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    activeCoupon,
    couponSuccess,
    couponError,
    applyCouponCode,
    removeCoupon
  } = useShop();

  const [couponInput, setCouponInput] = useState('');
  const [validating, setValidating] = useState(false);
  const navigate = useNavigate();

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidating(true);
    await applyCouponCode(couponInput);
    setValidating(false);
    setCouponInput('');
  };

  const handleProceedToCheckout = () => {
    navigate('/checkout');
  };

  const shippingCost = cartSubtotal >= 1000 || cartCount === 0 ? 0 : 100;
  const finalPayable = cartTotal + shippingCost;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6 font-sans">
        <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed font-light">
          You haven't added any of our handcrafted creations to your bag yet. Support rural traditional weavers by initiating your first order!
        </p>
        <Link
          to="/products"
          className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm px-6 py-3 rounded-full inline-block cursor-pointer transition-colors"
        >
          Explore Handloom Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans" id="shopping-cart-page">
      <h1 className="text-3xl font-serif font-bold text-gray-950">Your Shopping Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Cart Item List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(({ product, quantity }) => {
            const unitPrice = Math.round(product.price * (1 - product.discount / 100));
            const itemTotal = unitPrice * quantity;

            return (
              <div
                key={product.id}
                className="bg-white p-4 rounded-2xl border border-brand-100 shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between"
                id={`cart-item-${product.id}`}
              >
                {/* Image + Title */}
                <div className="flex items-center gap-4 w-full sm:w-1/2">
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="w-20 h-20 object-cover rounded-xl border border-brand-50"
                  />
                  <div>
                    <h3 className="font-serif font-bold text-gray-900 text-base line-clamp-1">
                      {product.title}
                    </h3>
                    <span className="text-xs font-mono text-brand-600 capitalize block">
                      {product.category.replace('-', ' ')}
                    </span>
                    <span className="text-xs text-gray-400 font-mono block mt-1">
                      Unit price: ₹{unitPrice}
                    </span>
                  </div>
                </div>

                {/* Quantity Control */}
                <div className="flex items-center border border-brand-200 rounded-full py-0.5 px-2.5 bg-brand-50/50">
                  <button
                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                    className="w-7 h-7 text-gray-500 font-bold hover:text-brand-600 text-base cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-bold font-mono text-gray-900">{quantity}</span>
                  <button
                    onClick={() => updateCartQuantity(product.id, quantity + 1)}
                    className="w-7 h-7 text-gray-500 font-bold hover:text-brand-600 text-base cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-fit border-t sm:border-0 pt-3 sm:pt-0 border-brand-50">
                  <div className="flex flex-col sm:items-end">
                    <span className="text-sm font-bold text-gray-950 font-mono">₹{itemTotal}</span>
                    {product.discount > 0 && (
                      <span className="text-[10px] text-accent-600 font-mono font-bold">
                        (₹{product.price - unitPrice} saved per piece)
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => removeFromCart(product.id)}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Quick CTA to return to Catalog */}
          <Link
            to="/products"
            className="text-brand-600 hover:text-brand-800 text-xs font-semibold flex items-center gap-1 font-mono pt-2"
          >
            ← Add more handloom creations to bag
          </Link>
        </div>

        {/* Right Col: Pricing Summary & Coupon Engine */}
        <div className="space-y-6">
          {/* Coupon Entry widget */}
          <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-gray-950 text-base flex items-center gap-2">
              <Ticket className="w-5 h-5 text-brand-600" /> Coupon Promo Code
            </h3>

            {activeCoupon ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex justify-between items-center text-xs font-mono">
                <div className="flex items-center gap-2 text-emerald-800">
                  <Tag className="w-4 h-4 fill-emerald-500 stroke-none" />
                  <div>
                    <span className="font-bold">{activeCoupon.code}</span> Applied!
                    <span className="block text-[10px] font-light mt-0.5 text-emerald-600">
                      Saving ₹{Math.round(cartDiscount)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={removeCoupon}
                  className="p-1 rounded hover:bg-emerald-100 text-emerald-800 cursor-pointer"
                  title="Remove coupon"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="E.g. HANDLOOM10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="bg-brand-50 border border-brand-200 rounded-xl px-3 py-2 text-xs font-mono flex-1 focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800"
                />
                <button
                  type="submit"
                  disabled={validating}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  {validating ? 'Checking...' : 'Apply'}
                </button>
              </form>
            )}

            {couponError && <p className="text-xs text-red-600 font-mono">{couponError}</p>}
            {couponSuccess && <p className="text-xs text-emerald-600 font-mono font-medium">{couponSuccess}</p>}
          </div>

          {/* Pricing Totals Card */}
          <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2">
              Summary Invoice
            </h3>

            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between items-center">
                <span>Total Items</span>
                <span className="font-mono font-medium text-gray-900">{cartCount} pieces</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Subtotal (including discounts)</span>
                <span className="font-mono font-medium text-gray-900">₹{Math.round(cartSubtotal)}</span>
              </div>
              
              {cartDiscount > 0 && (
                <div className="flex justify-between items-center text-emerald-600">
                  <span>Coupon Discount</span>
                  <span className="font-mono font-semibold">- ₹{Math.round(cartDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span>Estimated Shipping Fee</span>
                <span className="font-mono font-medium text-gray-900">
                  {shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}
                </span>
              </div>

              {shippingCost > 0 && (
                <p className="text-[10px] text-right text-amber-500 font-mono font-bold">
                  * Add ₹{1000 - Math.round(cartSubtotal)} more for free shipping!
                </p>
              )}
            </div>

            <hr className="border-brand-50" />

            <div className="flex justify-between items-center text-base font-serif font-bold text-gray-950 pt-1">
              <span>Final Payable</span>
              <span className="font-mono text-xl text-brand-900">₹{Math.round(finalPayable)}</span>
            </div>

            {/* Checkout CTA */}
            <button
              onClick={handleProceedToCheckout}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm py-3 px-4 rounded-full shadow flex items-center justify-center gap-2 mt-4 cursor-pointer hover:shadow-md transition-all"
            >
              Secure Order Placement <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
