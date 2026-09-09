import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useShop } from '../contexts/ShopContext';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Order, OrderItem } from '../types';
import { CheckCircle, ArrowRight, MessageSquare, ShoppingBag, Landmark, MapPin, Truck } from 'lucide-react';

export const Checkout: React.FC = () => {
  const { cart, cartSubtotal, cartDiscount, cartTotal, clearCart } = useShop();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  // Form inputs state
  const [name, setName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [countryCode, setCountryCode] = useState(() => {
    const rawPhone = profile?.phone || '';
    if (rawPhone.startsWith('+')) {
      const match = rawPhone.match(/^(\+\d+)/);
      if (match) return match[1];
    }
    return '+91';
  });
  const [phoneDigits, setPhoneDigits] = useState(() => {
    const rawPhone = profile?.phone || '';
    const cleaned = rawPhone.replace(/\D/g, '');
    return cleaned.slice(-10);
  });
  const [address, setAddress] = useState(profile?.address || '');

  const phone = phoneDigits.length === 10 ? `${countryCode} ${phoneDigits}` : '';

  const handlePhoneDigitsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/\D/g, '');
    if (clean.length <= 10) {
      setPhoneDigits(clean);
    }
  };
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  
  
  // Placement Status state
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const shippingCost = cartSubtotal >= 1000 ? 0 : 100;
  const finalPayable = cartTotal + shippingCost;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!name || !email || !phone || !address || !pincode || !city) return;

    setSubmitting(true);
    try {
      const orderItems: OrderItem[] = cart.map((item) => ({
        productId: item.product.id,
        title: item.product.title,
        price: Math.round(item.product.price * (1 - item.product.discount / 100)),
        quantity: item.quantity,
        image: item.product.images[0]
      }));

      const newOrder: Omit<Order, 'id'> = {
        userId: user?.uid || 'guest',
        customerName: name,
        email: email,
        phone: phone,
        address: `${address}, ${city} - ${pincode}`,
        items: orderItems,
        totalAmount: Math.round(finalPayable),
        status: 'Pending',
        createdAt: new Date().toISOString(),
        trackingNumber: `TRK${Math.floor(Math.random() * 900000 + 100000)}`
      };

      // 1. Save order to firestore
      let docRef;
      try {
        docRef = await addDoc(collection(db, 'orders'), newOrder);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
        return;
      }
      const savedOrder: Order = { id: docRef.id, ...newOrder };

      // 2. Batch update stock volumes for products
      for (const item of cart) {
        const productRef = doc(db, 'products', item.product.id);
        const newStock = Math.max(0, item.product.stock - item.quantity);
        try {
          await updateDoc(productRef, { stock: newStock });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `products/${item.product.id}`);
        }
      }

      setPlacedOrder(savedOrder);
      clearCart();
    } catch (err) {
      console.error('Error placing order:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendWhatsAppReceipt = () => {
    if (!placedOrder) return;

    const storeNumber = '919326580155';
    let itemsText = '';
    placedOrder.items.forEach((item, idx) => {
      itemsText += `${idx + 1}. ${item.title} (Qty: ${item.quantity}) - ₹${item.price * item.quantity}\n`;
    });

    const paymentText = placedOrder.totalAmount;
    const message = encodeURIComponent(
      `🛍️ *HandloomByShravani New Order Placed!*\n\n` +
      `*Order ID:* ${placedOrder.id}\n` +
      `*Customer Name:* ${placedOrder.customerName}\n` +
      `*Phone Number:* ${placedOrder.phone}\n` +
      `*Shipping Address:* ${placedOrder.address}\n\n` +
      `*Ordered Items:*\n${itemsText}\n` +
      `*Total Invoice Amount:* ₹${paymentText}\n` +
      `*Status:* Pending Payment Details\n\n` +
      `Kindly send details or ask for direct transfer details. Support our independent local craftswomen!`
    );

    window.open(`https://wa.me/${storeNumber}?text=${message}`, '_blank');
  };

  // 1. Render Placed order page
  if (placedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-8 font-sans" id="checkout-success-view">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto animate-bounce shadow">
          <CheckCircle className="w-12 h-12" />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-serif font-bold text-gray-900">Order Placed Successfully!</h1>
          <p className="text-sm text-gray-500 font-light">
            Thank you for buying from HandloomByShravani. Your invoice is generated!
          </p>
        </div>

        {/* Invoice Summary Box */}
        <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm text-left space-y-4 text-xs font-mono">
          <div className="flex justify-between items-center border-b border-brand-50 pb-2">
            <span className="font-bold uppercase">ORDER DETAILS</span>
            <span className="text-brand-600 font-bold">{placedOrder.id.slice(0, 8).toUpperCase()}</span>
          </div>

          <div className="space-y-2 text-gray-600">
            <div>
              <span className="font-semibold text-gray-900 block">Deliver To:</span>
              {placedOrder.customerName} ({placedOrder.phone})
            </div>
            <div>
              <span className="font-semibold text-gray-900 block">Address:</span>
              {placedOrder.address}
            </div>
            <div>
              <span className="font-semibold text-gray-900 block">Tracking ID:</span>
              {placedOrder.trackingNumber}
            </div>
          </div>

          <div className="border-t border-brand-50 pt-2 space-y-1 text-gray-600">
            <span className="font-semibold text-gray-900 block mb-1">Items list:</span>
            {placedOrder.items.map((item, index) => (
              <div key={index} className="flex justify-between">
                <span>{item.title} (x{item.quantity})</span>
                <span className="font-bold">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-brand-50 pt-3 flex justify-between text-sm text-gray-950 font-bold font-serif">
            <span>Total Payable</span>
            <span className="font-mono text-brand-900 text-base">₹{placedOrder.totalAmount}</span>
          </div>
        </div>

        {/* Action WhatsApp direct connect */}
        <div className="space-y-4">
          <button
            onClick={handleSendWhatsAppReceipt}
            className="w-full bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <MessageSquare className="w-5 h-5 fill-white stroke-none" />
            Share Receipt & Confirm Payment via WhatsApp
          </button>

          <Link
            to="/profile"
            className="text-brand-600 hover:text-brand-800 text-xs font-bold font-mono block hover:underline"
          >
            Check your Order History & Live tracking →
          </Link>

          <Link
            to="/"
            className="bg-brand-50 border border-brand-100 hover:bg-brand-100 text-gray-700 font-semibold text-xs py-2 px-6 rounded-full inline-block cursor-pointer transition-colors"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  // 2. Render Checkout Form if no order placed yet
  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center font-sans space-y-6">
        <h2 className="text-2xl font-serif font-bold text-gray-950">Checkout unavailable</h2>
        <p className="text-sm text-gray-500">Your shopping bag is empty. Please add items to checkout.</p>
        <Link to="/products" className="bg-brand-600 text-white px-6 py-2 rounded-full font-semibold inline-block">
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans" id="checkout-form-page">
      <h1 className="text-3xl font-serif font-bold text-gray-950">Secure checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Shipping Details Input form */}
        <form onSubmit={handleSubmitOrder} className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-6">
            <h2 className="text-lg font-serif font-bold text-gray-950 border-b border-brand-50 pb-2 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-600" /> Shipping & Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g. Aanya Sharma"
                  className="w-full bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
                />
              </div>

              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E.g. handloombyshravani@gmail.com"
                  className="w-full bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
                />
              </div>

              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">WhatsApp / Contact Phone *</label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800 font-mono w-[95px] shrink-0"
                  >
                    <option value="+91">+91 (IN)</option>
                    <option value="+1">+1 (US)</option>
                    <option value="+44">+44 (UK)</option>
                    <option value="+971">+971 (AE)</option>
                    <option value="+65">+65 (SG)</option>
                    <option value="+61">+61 (AU)</option>
                  </select>
                  <input
                    type="tel"
                    required
                    value={phoneDigits}
                    onChange={handlePhoneDigitsChange}
                    placeholder="ex.0000000000"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title="Please enter a 10-digit mobile number"
                    className="flex-1 bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800 font-mono tracking-wider"
                  />
                </div>
                <span className="text-[10px] text-gray-400 font-mono block">Accepts only numbers up to 10 digits and country code.</span>
              </div>

              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">Full Address Line *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="St. name, colony block, building number..."
                  className="w-full bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="E.g. Chanderi"
                  className="w-full bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-gray-400 uppercase">Pincode *</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="E.g. 473446"
                  className="w-full bg-brand-50/50 border border-brand-150 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
                />
              </div>
            </div>
          </div>

          {/* Payment option */}
          <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-4">
            <h2 className="text-lg font-serif font-bold text-gray-950 border-b border-brand-50 pb-2 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-brand-600" /> Payment Method
            </h2>

            <div className="p-4 border border-brand-600 bg-brand-50/50 rounded-2xl flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-brand-600 mt-1.5 shrink-0 animate-pulse"></div>
              <div>
                <span className="font-bold text-gray-900 block text-sm">Direct WhatsApp Confirmation & UPI</span>
                <span className="text-xs text-gray-500 font-light block mt-0.5 leading-relaxed">
                  Your order details are automatically packed and sent directly to our Studio's WhatsApp. You can complete the secure payment via GPAY, PhonePe, Paytm or Netbanking UPI directly after placing the order!
                </span>
              </div>
            </div>
          </div>

          {/* Checkout Submit CTA button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-6 rounded-full shadow hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? 'Placing Order...' : 'Confirm Order & Create Receipt'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Right Col: Invoice order lists */}
        <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm h-fit space-y-4">
          <h2 className="text-lg font-serif font-bold text-gray-950 border-b border-brand-50 pb-2 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-600" /> Bag Overview
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {cart.map(({ product, quantity }) => {
              const itemPrice = Math.round(product.price * (1 - product.discount / 100));

              return (
                <div key={product.id} className="flex items-center gap-3 justify-between py-1 text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-10 h-10 object-cover rounded-md border border-brand-50"
                    />
                    <div>
                      <span className="font-semibold text-gray-900 line-clamp-1 max-w-[150px]">
                        {product.title}
                      </span>
                      <span className="text-gray-400 font-mono">Qty: {quantity}</span>
                    </div>
                  </div>
                  <span className="font-mono text-gray-900 font-semibold">₹{itemPrice * quantity}</span>
                </div>
              );
            })}
          </div>

          <hr className="border-brand-50" />

          {/* Totals Invoice summaries */}
          <div className="space-y-2 text-xs text-gray-600 font-mono">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span>₹{Math.round(cartSubtotal)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Coupon Applied</span>
                <span>- ₹{Math.round(cartDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span>{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
            </div>
          </div>

          <hr className="border-brand-50" />

          <div className="flex justify-between items-center font-serif font-bold text-gray-950 pt-1 text-sm">
            <span>Total Payable</span>
            <span className="font-mono text-base text-brand-900">₹{Math.round(finalPayable)}</span>
          </div>

          {/* Secure strip */}
          <div className="bg-brand-50 p-3 rounded-lg flex items-center gap-2.5 text-[10px] text-gray-500 font-mono font-bold uppercase tracking-wider mt-4">
            <Truck className="w-4 h-4 text-brand-600 shrink-0" /> Fast Dispatch Enabled
          </div>
        </div>
      </div>
    </div>
  );
};
