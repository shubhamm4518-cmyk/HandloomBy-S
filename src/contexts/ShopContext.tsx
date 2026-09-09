import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Coupon } from '../types';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';

interface ShopContextType {
  cart: CartItem[];
  wishlist: Product[];
  activeCoupon: Coupon | null;
  couponError: string | null;
  couponSuccess: string | null;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  applyCouponCode: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartTotal: number;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('handloom_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const savedWishlist = localStorage.getItem('handloom_wishlist');
    return savedWishlist ? JSON.parse(savedWishlist) : [];
  });

  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(() => {
    const savedCoupon = localStorage.getItem('handloom_coupon');
    return savedCoupon ? JSON.parse(savedCoupon) : null;
  });

  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('handloom_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('handloom_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (activeCoupon) {
      localStorage.setItem('handloom_coupon', JSON.stringify(activeCoupon));
    } else {
      localStorage.removeItem('handloom_coupon');
    }
  }, [activeCoupon]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        const currentQty = newCart[existingIndex].quantity;
        const targetQty = currentQty + quantity;
        
        // Respect stock boundaries
        if (targetQty > product.stock) {
          newCart[existingIndex].quantity = product.stock;
        } else {
          newCart[existingIndex].quantity = targetQty;
        }
        return newCart;
      } else {
        return [...prevCart, { product, quantity: Math.min(quantity, product.stock) }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product.id === productId) {
          const targetQty = Math.max(1, Math.min(quantity, item.product.stock));
          return { ...item, quantity: targetQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setActiveCoupon(null);
    setCouponSuccess(null);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((prevWishlist) => {
      const exists = prevWishlist.some((item) => item.id === product.id);
      if (exists) {
        return prevWishlist.filter((item) => item.id !== product.id);
      } else {
        return [...prevWishlist, product];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item.id === productId);
  };

  const applyCouponCode = async (code: string): Promise<boolean> => {
    setCouponError(null);
    setCouponSuccess(null);
    const sanitizedCode = code.toUpperCase().trim();

    try {
      const couponQuery = query(
        collection(db, 'coupons'), 
        where('code', '==', sanitizedCode),
        where('isActive', '==', true)
      );
      const snapshot = await getDocs(couponQuery);
      
      if (snapshot.empty) {
        setCouponError('Invalid or expired coupon code');
        return false;
      }

      const couponData = snapshot.docs[0].data() as Coupon;
      const subtotal = cartSubtotal;

      if (couponData.minPurchase && subtotal < couponData.minPurchase) {
        setCouponError(`Minimum purchase of ₹${couponData.minPurchase} is required for this coupon`);
        return false;
      }

      setActiveCoupon(couponData);
      setCouponSuccess(`Coupon "${sanitizedCode}" applied successfully!`);
      return true;
    } catch (e) {
      console.error('Error querying coupon:', e);
      setCouponError('Error processing coupon. Please try again.');
      return false;
    }
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
    setCouponSuccess(null);
    setCouponError(null);
  };

  // Derive cart analytics
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  
  const cartSubtotal = cart.reduce((total, item) => {
    const discountedPrice = item.product.price * (1 - item.product.discount / 100);
    return total + discountedPrice * item.quantity;
  }, 0);

  let cartDiscount = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === 'percentage') {
      cartDiscount = cartSubtotal * (activeCoupon.discountValue / 100);
    } else {
      cartDiscount = activeCoupon.discountValue;
    }
  }

  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  return (
    <ShopContext.Provider value={{
      cart,
      wishlist,
      activeCoupon,
      couponError,
      couponSuccess,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      applyCouponCode,
      removeCoupon,
      cartCount,
      cartSubtotal,
      cartDiscount,
      cartTotal
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
