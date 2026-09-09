import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product, Category, Order, Review, Coupon, HeroSlide } from '../types';
import {
  LayoutDashboard,
  ShoppingBag,
  ListCollapse,
  ClipboardList,
  Star,
  Ticket,
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle,
  Truck,
  PackageX,
  DollarSign,
  Image
} from 'lucide-react';
import { DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, DEFAULT_COUPONS, DEFAULT_REVIEWS, DEFAULT_HERO_SLIDES } from '../data';

const compressAndResizeImage = (file: File, maxWidth = 1000, maxHeight = 1000, quality = 0.7): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };
      img.onerror = () => {
        resolve('');
      };
    };
    reader.onerror = () => {
      resolve('');
    };
  });
};

type AdminTab = 'overview' | 'products' | 'categories' | 'slides' | 'orders' | 'reviews' | 'coupons';

export const AdminDashboard: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect non-admins safely
  useEffect(() => {
    if (!authLoading) {
      if (!user || profile?.role !== 'admin') {
        navigate('/login');
      }
    }
  }, [user, profile, authLoading, navigate]);

  // Active Tab state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Database lists
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Modals states
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Hero Slides Modals & Form states
  const [slideFormOpen, setSlideFormOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);

  // New Slide fields state
  const [sTitle, setSTitle] = useState('');
  const [sSubtitle, setSSubtitle] = useState('');
  const [sDescription, setSDescription] = useState('');
  const [sImage, setSImage] = useState('');
  const [sCta, setSCta] = useState('');
  const [sLink, setSLink] = useState('');

  // New Product fields state
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState(1000);
  const [pDiscount, setPDiscount] = useState(0);
  const [pCategory, setPCategory] = useState('handloom-products');
  const [pStock, setPStock] = useState(10);
  const [pImages, setPImages] = useState<string[]>(['']);
  const [pSpecs, setPSpecs] = useState<Record<string, string>>({
    Material: '100% Cotton Handloom',
    Origin: 'Chanderi'
  });

  // New Category state
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatImage, setNewCatImage] = useState('');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // New Coupon state
  const [newCpCode, setNewCpCode] = useState('');
  const [newCpType, setNewCpType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCpVal, setNewCpVal] = useState(10);
  const [newCpMin, setNewCpMin] = useState(500);

  // Success notifications
  const [actionSuccess, setActionSuccess] = useState('');

  // Custom Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const prodSnap = await getDocs(collection(db, 'products'));
      const catSnap = await getDocs(collection(db, 'categories'));
      const ordSnap = await getDocs(collection(db, 'orders'));
      const revSnap = await getDocs(collection(db, 'reviews'));
      const cpnSnap = await getDocs(collection(db, 'coupons'));
      const slideSnap = await getDocs(collection(db, 'hero-slides'));

      const prodList: Product[] = [];
      prodSnap.forEach((doc) => prodList.push({ id: doc.id, ...doc.data() } as Product));
      setProducts(prodList.length ? prodList : DEFAULT_PRODUCTS);

      const catList: Category[] = [];
      catSnap.forEach((doc) => catList.push({ id: doc.id, ...doc.data() } as Category));
      setCategories(catList.length ? catList : DEFAULT_CATEGORIES);

      const ordList: Order[] = [];
      ordSnap.forEach((doc) => ordList.push({ id: doc.id, ...doc.data() } as Order));
      ordList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(ordList);

      const revList: Review[] = [];
      revSnap.forEach((doc) => revList.push({ id: doc.id, ...doc.data() } as Review));
      setReviews(revList.length ? revList : DEFAULT_REVIEWS);

      const cpnList: Coupon[] = [];
      cpnSnap.forEach((doc) => cpnList.push({ id: doc.id, ...doc.data() } as Coupon));
      setCoupons(cpnList.length ? cpnList : DEFAULT_COUPONS);

      const slideList: HeroSlide[] = [];
      slideSnap.forEach((doc) => slideList.push({ id: doc.id, ...doc.data() } as HeroSlide));
      setSlides(slideList.length ? slideList : DEFAULT_HERO_SLIDES);

    } catch (err) {
      console.error('Error loading dashboard:', err);
      // Fallback arrays so local operations still function nicely!
      setProducts(DEFAULT_PRODUCTS);
      setCategories(DEFAULT_CATEGORIES);
      setCoupons(DEFAULT_COUPONS);
      setReviews(DEFAULT_REVIEWS);
      setSlides(DEFAULT_HERO_SLIDES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const triggerToast = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(''), 4000);
  };

  // Product CRUD
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressAndResizeImage(file);
      if (compressed) {
        setPImages([compressed]);
      }
    } catch (err) {
      console.error('Failed to compress product image:', err);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPImages([reader.result]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressAndResizeImage(file);
      if (compressed) {
        setNewCatImage(compressed);
      }
    } catch (err) {
      console.error('Failed to compress category image:', err);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewCatImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSlideImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressAndResizeImage(file);
      if (compressed) {
        setSImage(compressed);
      }
    } catch (err) {
      console.error('Failed to compress slide image:', err);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setSImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Hero Slide CRUD
  const handleOpenCreateSlide = () => {
    setEditingSlide(null);
    setSTitle('');
    setSSubtitle('');
    setSDescription('');
    setSImage('');
    setSCta('Shop Now');
    setSLink('/products');
    setSlideFormOpen(true);
  };

  const handleOpenEditSlide = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setSTitle(slide.title);
    setSSubtitle(slide.subtitle);
    setSDescription(slide.description || '');
    setSImage(slide.image);
    setSCta(slide.cta || 'Shop Now');
    setSLink(slide.link || '/products');
    setSlideFormOpen(true);
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sTitle || !sImage) {
      alert("Title and Image are required!");
      return;
    }

    const slideData = {
      title: sTitle,
      subtitle: sSubtitle,
      description: sDescription,
      image: sImage,
      cta: sCta || 'Shop Now',
      link: sLink || '/products'
    };

    try {
      if (editingSlide) {
        await setDoc(doc(db, 'hero-slides', editingSlide.id), slideData, { merge: true });
        triggerToast(`Slide "${sTitle}" updated successfully!`);
      } else {
        await addDoc(collection(db, 'hero-slides'), slideData);
        triggerToast(`New slide "${sTitle}" added successfully!`);
      }
      setSlideFormOpen(false);
      loadAllData();
    } catch (err: any) {
      console.error('Error saving slide:', err);
      handleFirestoreError(err, editingSlide ? OperationType.UPDATE : OperationType.CREATE, `hero-slides/${editingSlide?.id || 'new'}`);
      alert(`Failed to save slide: ${err?.message || err || 'Unknown error'}`);
    }
  };

  const handleDeleteSlide = (id: string, title: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Hero Slide',
      message: `Are you sure you want to delete the slide "${title}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'hero-slides', id));
          triggerToast(`Slide "${title}" deleted.`);
          loadAllData();
        } catch (e) {
          console.error(e);
        }
        setConfirmModal(null);
      }
    });
  };

  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setPTitle('');
    setPDesc('');
    setPPrice(199);
    setPDiscount(0);
    setPCategory(categories[0]?.id || 'keychains');
    setPStock(15);
    setPImages(['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80']);
    setPSpecs({ Material: 'Premium Milk Cotton Yarn', Style: 'Bespoke hand-knitted' });
    setProductFormOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPTitle(prod.title);
    setPDesc(prod.description);
    setPPrice(prod.price);
    setPDiscount(prod.discount);
    setPCategory(prod.category);
    setPStock(prod.stock);
    setPImages(prod.images && prod.images.length ? prod.images : ['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80']);
    setPSpecs(prod.specifications || { Material: 'Premium Milk Cotton Yarn' });
    setProductFormOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle || !pDesc) return;

    const prodData: Omit<Product, 'id'> = {
      title: pTitle,
      description: pDesc,
      price: Number(pPrice),
      discount: Number(pDiscount),
      category: pCategory,
      stock: Number(pStock),
      images: pImages.filter((img) => img.trim() !== ''),
      specifications: pSpecs,
      rating: editingProduct?.rating || 4.5,
      reviewCount: editingProduct?.reviewCount || 0,
      createdAt: editingProduct?.createdAt || new Date().toISOString()
    };

    try {
      if (editingProduct) {
        // Edit existing product
        await setDoc(doc(db, 'products', editingProduct.id), prodData, { merge: true });
        triggerToast(`Product "${pTitle}" updated successfully!`);
      } else {
        // Create new product
        const docRef = await addDoc(collection(db, 'products'), prodData);
        triggerToast(`New product "${pTitle}" added with ID ${docRef.id.slice(0, 6)}!`);
      }
      setProductFormOpen(false);
      loadAllData();
    } catch (err) {
      console.error('Error saving product:', err);
    }
  };

  const handleDeleteProduct = (id: string, title: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Product',
      message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'products', id));
          triggerToast(`Product "${title}" deleted.`);
          loadAllData();
        } catch (e) {
          console.error(e);
        }
        setConfirmModal(null);
      }
    });
  };

  // Category creation or editing
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName || !newCatSlug) return;

    const catData = {
      name: newCatName,
      slug: newCatSlug,
      image: newCatImage || 'https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&w=600&q=80'
    };

    try {
      if (editingCategory) {
        await setDoc(doc(db, 'categories', editingCategory.id), catData, { merge: true });
        triggerToast(`Category "${newCatName}" updated!`);
      } else {
        await addDoc(collection(db, 'categories'), catData);
        triggerToast(`Category "${newCatName}" added!`);
      }
      setNewCatName('');
      setNewCatSlug('');
      setNewCatImage('');
      setEditingCategory(null);
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = (id: string, name: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Category Collection',
      message: `Are you sure you want to delete the category "${name}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'categories', id));
          triggerToast(`Category "${name}" has been deleted.`);
          loadAllData();
        } catch (err) {
          console.error(err);
        }
        setConfirmModal(null);
      }
    });
  };

  const handleDeleteOrder = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Order Record',
      message: `Are you sure you want to delete Order "${id.slice(0, 8).toUpperCase()}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'orders', id));
          triggerToast('Order has been deleted.');
          loadAllData();
        } catch (err) {
          console.error(err);
        }
        setConfirmModal(null);
      }
    });
  };

  // Order status Logistics update
  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      triggerToast(`Order status updated to "${status}".`);
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderTracking = async (orderId: string, trackingNumber: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { trackingNumber });
      triggerToast(`Tracking ID set to "${trackingNumber}".`);
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Coupon Creation
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCpCode) return;

    const couponData: Omit<Coupon, 'id'> = {
      code: newCpCode.toUpperCase().trim(),
      discountType: newCpType,
      discountValue: Number(newCpVal),
      minPurchase: Number(newCpMin),
      isActive: true
    };

    try {
      await addDoc(collection(db, 'coupons'), couponData);
      triggerToast(`Coupon code "${newCpCode}" added!`);
      setNewCpCode('');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleCouponActive = async (id: string, currentActive: boolean) => {
    try {
      await updateDoc(doc(db, 'coupons', id), { isActive: !currentActive });
      triggerToast(`Coupon code status toggled!`);
      loadAllData();
    } catch (e) {
      console.error(e);
    }
  };

  // Review deletion
  const handleDeleteReview = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Customer Review',
      message: 'Are you sure you want to delete this customer review comment? This action cannot be undone.',
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'reviews', id));
          triggerToast('Review deleted successfully.');
          loadAllData();
        } catch (e) {
          console.error(e);
        }
        setConfirmModal(null);
      }
    });
  };

  // Helper values
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const activeOrdersCount = orders.filter((o) => o.status === 'Pending' || o.status === 'Confirmed').length;

  const sidebarItems = [
    { id: 'overview', label: 'Overview Stats', icon: LayoutDashboard },
    { id: 'products', label: 'Manage Products', icon: ShoppingBag },
    { id: 'categories', label: 'Manage Categories', icon: ListCollapse },
    { id: 'slides', label: 'Manage Hero Slides', icon: Image },
    { id: 'orders', label: 'Manage Orders', icon: ClipboardList },
    { id: 'reviews', label: 'Manage Reviews', icon: Star },
    { id: 'coupons', label: 'Manage Coupons', icon: Ticket }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans" id="admin-dashboard-container">
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-brand-950 p-6 rounded-2xl border border-brand-800 text-white shadow">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-200">HandloomByShravani Merchant Center</h1>
          <p className="text-sm text-brand-300 font-light mt-1">
            Manage your bespoke crochet catalogs, update orders, and control product listings.
          </p>
        </div>

        <button
          onClick={loadAllData}
          className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
        >
          Refresh Live Metrics
        </button>
      </div>

      {/* Main Grid: Sidebar + Subtab contents */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR TABS SELECTION */}
        <nav className="space-y-1 bg-white p-4 rounded-2xl border border-brand-100 shadow-sm h-fit">
          {sidebarItems.map((item) => {
            const IconComp = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors text-left cursor-pointer ${active ? 'bg-brand-600 text-white' : 'text-gray-700 hover:bg-brand-50 hover:text-brand-700'}`}
              >
                <IconComp className="w-4.5 h-4.5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* DETAILS SUBTAB VIEWPORT AREA */}
        <main className="lg:col-span-3 space-y-6">
          {actionSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs font-mono font-bold animate-pulse flex items-center gap-2">
              <CheckCircle className="w-5 h-5" /> {actionSuccess}
            </div>
          )}

          {loading ? (
            <div className="bg-white p-16 text-center space-y-4 rounded-2xl border border-brand-100 shadow-sm">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-gray-400 font-mono">Querying latest Firestore database metrics...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-8" id="admin-tab-overview">
                  {/* Metric Bento Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-5 rounded-2xl border border-brand-100 shadow-sm flex items-center gap-4">
                      <div className="p-3 bg-brand-50 rounded-xl text-brand-600 shrink-0">
                        <DollarSign className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-gray-400 font-mono block">TOTAL REVENUE</span>
                        <span className="text-xl font-bold font-mono text-gray-950">₹{totalRevenue}</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-brand-100 shadow-sm flex items-center gap-4">
                      <div className="p-3 bg-yellow-50 rounded-xl text-yellow-600 shrink-0">
                        <ClipboardList className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-gray-400 font-mono block">ACTIVE ORDERS</span>
                        <span className="text-xl font-bold font-mono text-gray-950">{activeOrdersCount}</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-brand-100 shadow-sm flex items-center gap-4">
                      <div className="p-3 bg-accent-50 rounded-xl text-accent-600 shrink-0">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-gray-400 font-mono block">CATALOG CREATIONS</span>
                        <span className="text-xl font-bold font-mono text-gray-950">{products.length}</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-brand-100 shadow-sm flex items-center gap-4">
                      <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                        <Ticket className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-gray-400 font-mono block">ACTIVE COUPONS</span>
                        <span className="text-xl font-bold font-mono text-gray-950">
                          {coupons.filter((c) => c.isActive).length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Recent Placed orders Overview table */}
                  <div className="bg-white rounded-2xl border border-brand-100 shadow-sm p-6 space-y-4">
                    <h3 className="text-base font-serif font-bold text-gray-950">Latest Placed Orders</h3>
                    {orders.length === 0 ? (
                      <p className="text-xs text-gray-400 font-mono italic">No customer checkout transactions found.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-brand-50 text-gray-400 font-mono uppercase tracking-wider">
                              <th className="py-2.5">ID</th>
                              <th className="py-2.5">Customer Name</th>
                              <th className="py-2.5">Price</th>
                              <th className="py-2.5">Status</th>
                              <th className="py-2.5">Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-brand-50 text-gray-700">
                            {orders.slice(0, 5).map((ord) => (
                              <tr key={ord.id}>
                                <td className="py-3 font-mono font-bold text-gray-950">{ord.id.slice(0, 8).toUpperCase()}</td>
                                <td className="py-3">{ord.customerName}</td>
                                <td className="py-3 font-mono font-bold">₹{ord.totalAmount}</td>
                                <td className="py-3">
                                  <span className="bg-brand-50 px-2 py-0.5 rounded font-bold">{ord.status}</span>
                                </td>
                                <td className="py-3 font-mono">{new Date(ord.createdAt).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: PRODUCTS CRUD */}
              {activeTab === 'products' && (
                <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-6" id="admin-tab-products">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-4 border-b border-brand-50">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-gray-950">Crochet Products Catalog</h3>
                      <p className="text-xs text-gray-500 font-light mt-0.5">Add, update, or remove items from your live retail storefront.</p>
                    </div>
                    <button
                      onClick={handleOpenCreateProduct}
                      className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> Add New Crochet Item
                    </button>
                  </div>

                  {/* List View Table */}
                  <div className="overflow-x-auto rounded-xl border border-brand-100">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-brand-50/50 border-b border-brand-100 text-gray-500 font-mono uppercase tracking-wider">
                          <th className="py-3 px-4">Item Details</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Base Price</th>
                          <th className="py-3 px-4">Selling Price</th>
                          <th className="py-3 px-4">Stock Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-50 text-gray-700">
                        {products.map((p) => {
                          const sellingPrice = p.price * (1 - p.discount / 100);
                          return (
                            <tr key={p.id} className="hover:bg-brand-50/20 transition-colors">
                              <td className="py-3 px-4 flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-gray-100 border border-brand-100 overflow-hidden shrink-0">
                                  <img 
                                    src={p.images && p.images[0] ? p.images[0] : 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=120&q=80'} 
                                    alt={p.title} 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <span className="font-serif font-bold text-gray-900 text-sm block truncate max-w-[180px]" title={p.title}>
                                    {p.title}
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-mono block">ID: {p.id.slice(0, 8)}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="bg-brand-50 text-brand-800 text-[10px] px-2 py-0.5 rounded-full font-mono font-medium capitalize">
                                  {p.category.replace('-', ' ')}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono text-gray-400 line-through">₹{p.price}</td>
                              <td className="py-3 px-4 font-mono">
                                <div className="font-bold text-gray-900">₹{Math.round(sellingPrice)}</div>
                                {p.discount > 0 && (
                                  <div className="text-[10px] text-accent-600 font-bold font-mono">{p.discount}% OFF</div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                {p.stock <= 0 ? (
                                  <span className="bg-red-50 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded">Out of Stock</span>
                                ) : p.stock <= 5 ? (
                                  <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">Low Stock ({p.stock} left)</span>
                                ) : (
                                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">In Stock ({p.stock})</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditProduct(p)}
                                    className="p-1.5 rounded-lg border border-brand-100 hover:bg-brand-50 text-gray-600 hover:text-brand-600 transition-colors"
                                    title="Edit Product Details"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id, p.title)}
                                    className="p-1.5 rounded-lg border border-red-100 hover:bg-red-50 text-red-400 hover:text-red-500 transition-colors"
                                    title="Delete Product"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: CATEGORIES LIST */}
              {activeTab === 'categories' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="admin-tab-categories">
                  {/* Add/Edit form */}
                  <aside className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm h-fit space-y-4">
                    <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        {editingCategory ? (
                          <>
                            <Edit2 className="w-4 h-4 text-brand-600" /> Edit Collection
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 text-brand-600" /> New Collection
                          </>
                        )}
                      </span>
                      {editingCategory && (
                        <button
                          onClick={() => {
                            setEditingCategory(null);
                            setNewCatName('');
                            setNewCatSlug('');
                            setNewCatImage('');
                          }}
                          className="text-xs text-red-500 hover:underline cursor-pointer font-sans font-medium"
                        >
                          Cancel
                        </button>
                      )}
                    </h3>

                    <form onSubmit={handleSaveCategory} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono font-bold text-gray-400 uppercase">Category Name</label>
                        <input
                          type="text"
                          required
                          value={newCatName}
                          onChange={(e) => {
                            setNewCatName(e.target.value);
                            setNewCatSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                          }}
                          placeholder="E.g. Traditional Shawls"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono font-bold text-gray-400 uppercase">Slug Identifier</label>
                        <input
                          type="text"
                          required
                          value={newCatSlug}
                          onChange={(e) => setNewCatSlug(e.target.value)}
                          placeholder="e.g. traditional-shawls"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 font-mono"
                        />
                      </div>

                      <div className="space-y-2 bg-brand-50/20 p-3 rounded-xl border border-brand-100/50">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-mono font-bold text-gray-400 uppercase">Banner Image</label>
                          <span className="text-[10px] text-brand-600 font-medium">Upload or paste link</span>
                        </div>
                        
                        <div className="space-y-2.5">
                          <div>
                            <span className="text-[10px] text-gray-500 font-mono block mb-1">Option A: Upload Image File</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleCategoryImageUpload}
                              className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-brand-100 file:text-brand-800 hover:file:bg-brand-200 cursor-pointer"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] text-gray-500 font-mono block mb-1">Option B: Image URL Link</span>
                            <input
                              type="text"
                              value={newCatImage}
                              onChange={(e) => setNewCatImage(e.target.value)}
                              placeholder="https://..."
                              className="w-full bg-white border border-brand-200 rounded-lg py-1 px-2.5 text-xs focus:outline-none text-gray-800"
                            />
                          </div>

                          {newCatImage && (
                            <div className="mt-2 pt-2 border-t border-brand-100 flex items-center gap-2.5">
                              <img
                                src={newCatImage}
                                alt="Preview"
                                className="w-10 h-10 object-cover rounded-lg border border-brand-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <span className="text-[9px] text-emerald-600 font-mono font-bold block">✓ Image Selected</span>
                                <button
                                  type="button"
                                  onClick={() => setNewCatImage('')}
                                  className="text-[10px] text-red-500 hover:underline cursor-pointer block mt-0.5"
                                >
                                  Clear Image
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                      >
                        {editingCategory ? 'Update Category Collection' : 'Append Category Collection'}
                      </button>
                    </form>
                  </aside>

                  {/* Collection Table view */}
                  <section className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm md:col-span-2 space-y-4">
                    <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2">
                      Active Collections ({categories.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {categories.map((cat) => (
                        <div key={cat.id} className="border border-brand-100 rounded-xl overflow-hidden bg-brand-50/30 flex justify-between items-center p-2.5">
                          <div className="flex gap-3 items-center min-w-0">
                            <img src={cat.image} alt={cat.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                            <div className="min-w-0">
                              <span className="font-bold text-gray-900 text-sm block truncate" title={cat.name}>{cat.name}</span>
                              <span className="text-[10px] font-mono text-gray-400 block truncate">Slug: {cat.slug}</span>
                            </div>
                          </div>
                          
                          <div className="flex gap-1 shrink-0">
                            <button
                              onClick={() => {
                                setEditingCategory(cat);
                                setNewCatName(cat.name);
                                setNewCatSlug(cat.slug);
                                setNewCatImage(cat.image || '');
                              }}
                              className="p-1.5 hover:bg-brand-100 text-brand-700 rounded-lg transition-colors cursor-pointer"
                              title="Edit Category"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id, cat.name)}
                              className="p-1.5 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer"
                              title="Delete Category"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 4: ORDERS CONTROL */}
              {activeTab === 'orders' && (
                <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-6" id="admin-tab-orders">
                  <h3 className="text-lg font-serif font-bold text-gray-950 border-b border-brand-50 pb-3">
                    Active Checkout Orders ({orders.length})
                  </h3>

                  {orders.length === 0 ? (
                    <p className="text-xs text-gray-400 font-mono italic">No customer checkout registers found.</p>
                  ) : (
                    <div className="space-y-6 divide-y divide-brand-50">
                      {orders.map((ord) => (
                        <div key={ord.id} className="pt-4 first:pt-0 space-y-3">
                          <div className="flex flex-wrap justify-between items-center text-xs font-mono text-gray-500 gap-2">
                            <div>
                              ORDER ID: <span className="font-bold text-gray-950">{ord.id.slice(0, 8).toUpperCase()}</span>
                            </div>
                            <div>
                              CUSTOMER: <span className="font-bold text-gray-950">{ord.customerName}</span>
                            </div>
                            <div>
                              CONTACT: <span className="font-bold text-gray-950">{ord.phone}</span>
                            </div>
                            <div>
                              DATE: <span className="font-bold text-gray-950">{new Date(ord.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div className="text-xs text-gray-600 bg-brand-50/50 p-4 rounded-xl space-y-2 border border-brand-100">
                            <span className="font-bold text-gray-900 block font-serif">Ordered items:</span>
                            {ord.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between font-mono">
                                <span>{it.title} (x{it.quantity})</span>
                                <span>₹{it.price * it.quantity}</span>
                              </div>
                            ))}
                            <div className="border-t border-brand-100 pt-2 flex justify-between font-bold text-gray-900 font-serif">
                              <span>Total Invoice:</span>
                              <span className="font-mono text-brand-900">₹{ord.totalAmount}</span>
                            </div>
                          </div>

                          {/* Logistics Update row */}
                          <div className="flex flex-wrap justify-between items-center gap-4 text-xs font-mono">
                            <div className="flex flex-wrap gap-4 items-center">
                              <div className="flex items-center gap-2">
                                <span>Update Logistics:</span>
                                <select
                                  value={ord.status}
                                  onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as Order['status'])}
                                  className="bg-white border border-brand-250 rounded px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-gray-700"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </div>

                              {/* Tracking Input */}
                              <div className="flex items-center gap-2">
                                <span>Tracking ID:</span>
                                <input
                                  type="text"
                                  defaultValue={ord.trackingNumber || ''}
                                  placeholder="TRKXXXXXX"
                                  onBlur={(e) => handleUpdateOrderTracking(ord.id, e.target.value)}
                                  className="bg-white border border-brand-250 rounded px-2.5 py-1 text-xs focus:outline-none text-gray-800 w-32"
                                />
                              </div>
                            </div>

                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="px-3 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                              title="Delete Order Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete Order
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: REVIEWS MODERATION */}
              {activeTab === 'reviews' && (
                <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm space-y-6" id="admin-tab-reviews">
                  <h3 className="text-lg font-serif font-bold text-gray-950 border-b border-brand-50 pb-3">
                    Customer Comments Moderation ({reviews.length})
                  </h3>

                  {reviews.length === 0 ? (
                    <p className="text-xs text-gray-400 font-mono italic">No customer reviews logs found.</p>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((rev) => (
                        <div key={rev.id} className="border border-brand-50 p-4 rounded-xl bg-brand-50/20 flex justify-between items-start gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-bold text-gray-950 font-serif">{rev.userName}</span>
                              <span className="text-gray-400">({rev.rating}★)</span>
                              <span className="text-gray-300">|</span>
                              <span className="text-[10px] text-brand-600 font-mono">Product ID: {rev.productId}</span>
                            </div>
                            <p className="text-xs text-gray-600 font-light leading-relaxed">
                              "{rev.comment}"
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                            title="Delete comment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: HERO SLIDES */}
              {activeTab === 'slides' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="admin-tab-slides">
                  {/* Add/Edit Slide form */}
                  <aside className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm h-fit space-y-4">
                    <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        {editingSlide ? (
                          <>
                            <Edit2 className="w-4 h-4 text-brand-600" /> Edit Slide
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 text-brand-600" /> New Slide
                          </>
                        )}
                      </span>
                      {editingSlide && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlide(null);
                            setSTitle('');
                            setSSubtitle('');
                            setSDescription('');
                            setSImage('');
                            setSCta('Shop Now');
                            setSLink('/products');
                          }}
                          className="text-[10px] text-gray-400 hover:text-red-500 font-mono flex items-center gap-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" /> Cancel
                        </button>
                      )}
                    </h3>

                    <form onSubmit={handleSaveSlide} className="space-y-4 text-xs font-sans">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Slide Title</label>
                        <input
                          type="text"
                          required
                          value={sTitle}
                          onChange={(e) => setSTitle(e.target.value)}
                          placeholder="e.g. Charming Handcrafted Keychains"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Slide Subtitle</label>
                        <input
                          type="text"
                          value={sSubtitle}
                          onChange={(e) => setSSubtitle(e.target.value)}
                          placeholder="e.g. Soft, Detailed & Beautiful"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Slide Description</label>
                        <textarea
                          rows={3}
                          value={sDescription}
                          onChange={(e) => setSDescription(e.target.value)}
                          placeholder="A brief descriptive pitch for this slide..."
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 resize-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Button Text (CTA)</label>
                        <input
                          type="text"
                          value={sCta}
                          onChange={(e) => setSCta(e.target.value)}
                          placeholder="e.g. Shop Now"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Redirect URL Link</label>
                        <input
                          type="text"
                          value={sLink}
                          onChange={(e) => setSLink(e.target.value)}
                          placeholder="e.g. /products?category=keychains"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 font-mono"
                        />
                      </div>

                      {/* Image Field */}
                      <div className="space-y-2 bg-brand-50/20 p-3 rounded-xl border border-brand-100/50">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-mono font-bold text-gray-400 uppercase">Slide Background Image</label>
                          <span className="text-[10px] text-brand-600 font-medium">Upload or Link</span>
                        </div>
                        
                        <div className="space-y-2.5">
                          <div>
                            <span className="text-[10px] text-gray-500 font-mono block mb-1">Option A: Upload Image File</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleSlideImageUpload}
                              className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-brand-100 file:text-brand-800 hover:file:bg-brand-200 cursor-pointer"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] text-gray-500 font-mono block mb-1">Option B: Image URL Link</span>
                            <input
                              type="text"
                              value={sImage}
                              onChange={(e) => setSImage(e.target.value)}
                              placeholder="https://images.unsplash.com/..."
                              className="w-full bg-white border border-brand-200 rounded-lg py-1 px-2.5 text-xs focus:outline-none text-gray-800"
                            />
                          </div>

                          {sImage && (
                            <div className="mt-2 pt-2 border-t border-brand-100 flex items-center gap-2.5">
                              <img
                                src={sImage}
                                alt="Preview"
                                className="w-12 h-12 object-cover rounded-lg border border-brand-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <span className="text-[9px] text-emerald-600 font-mono font-bold block">✓ Image Selected</span>
                                <button
                                  type="button"
                                  onClick={() => setSImage('')}
                                  className="text-[10px] text-red-500 hover:underline cursor-pointer block mt-0.5"
                                >
                                  Clear Image
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                      >
                        {editingSlide ? 'Update Hero Slide' : 'Save New Slide'}
                      </button>
                    </form>
                  </aside>

                  {/* Slides Grid / List */}
                  <section className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm md:col-span-2 space-y-4">
                    <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2">
                      Active Hero Slides ({slides.length})
                    </h3>

                    <div className="grid grid-cols-1 gap-4">
                      {slides.map((slide) => (
                        <div key={slide.id} className="border border-brand-100 rounded-xl overflow-hidden bg-brand-50/30 flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 gap-4">
                          <div className="flex gap-4 items-start min-w-0">
                            <img src={slide.image} alt={slide.title} className="w-20 h-16 object-cover rounded-lg shrink-0 border border-brand-200" />
                            <div className="min-w-0 space-y-1">
                              <span className="text-xs font-mono font-bold text-brand-600 block uppercase tracking-wider">{slide.subtitle}</span>
                              <span className="font-bold text-gray-900 text-sm block truncate" title={slide.title}>{slide.title}</span>
                              <p className="text-xs text-gray-500 font-light line-clamp-1">{slide.description}</p>
                              <div className="flex gap-4 text-[10px] font-mono text-gray-400">
                                <span>CTA: <strong className="text-gray-600">{slide.cta}</strong></span>
                                <span>Link: <strong className="text-gray-600">{slide.link}</strong></span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => handleOpenEditSlide(slide)}
                              className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Slide"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSlide(slide.id, slide.title)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Slide"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 6: COUPONS */}
              {activeTab === 'coupons' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="admin-tab-coupons">
                  {/* Add coupon form */}
                  <aside className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm h-fit space-y-4">
                    <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-brand-600" /> New Coupon
                    </h3>

                    <form onSubmit={handleAddCoupon} className="space-y-4 text-xs font-sans">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Coupon Code</label>
                        <input
                          type="text"
                          required
                          value={newCpCode}
                          onChange={(e) => setNewCpCode(e.target.value)}
                          placeholder="E.g. SUMMER20"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 font-mono font-bold"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Type</label>
                        <select
                          value={newCpType}
                          onChange={(e) => setNewCpType(e.target.value as any)}
                          className="w-full bg-white border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none"
                        >
                          <option value="percentage">Percentage (%)</option>
                          <option value="fixed">Fixed Flat Discount (₹)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Value</label>
                        <input
                          type="number"
                          required
                          value={newCpVal}
                          onChange={(e) => setNewCpVal(Number(e.target.value))}
                          placeholder="e.g. 10"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none text-gray-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Min Purchase Threshold (₹)</label>
                        <input
                          type="number"
                          required
                          value={newCpMin}
                          onChange={(e) => setNewCpMin(Number(e.target.value))}
                          placeholder="e.g. 500"
                          className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-xs focus:outline-none text-gray-800"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                      >
                        Publish Promo Code
                      </button>
                    </form>
                  </aside>

                  {/* Coupon List Table */}
                  <section className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm md:col-span-2 space-y-4">
                    <h3 className="font-serif font-bold text-gray-950 text-base border-b border-brand-50 pb-2">
                      Active Promo Codes ({coupons.length})
                    </h3>

                    <div className="space-y-3">
                      {coupons.map((cp) => (
                        <div key={cp.id} className="border border-brand-100 rounded-xl bg-brand-50/20 p-4 flex justify-between items-center">
                          <div className="text-xs">
                            <span className="font-bold text-gray-900 font-mono block">{cp.code}</span>
                            <span className="text-gray-400 mt-1 block">
                              {cp.discountType === 'percentage' ? `${cp.discountValue}% Off` : `₹${cp.discountValue} Off`}{' '}
                              on minimum purchase ₹{cp.minPurchase}
                            </span>
                          </div>

                          <button
                            onClick={() => handleToggleCouponActive(cp.id, cp.isActive)}
                            className={`text-xs py-1 px-3 rounded-full cursor-pointer transition-colors font-semibold ${cp.isActive ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                          >
                            {cp.isActive ? 'Active' : 'Disabled'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* REUSABLE PRODUCT CREATE/EDIT DIALOG MODAL STAGE */}
      {productFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-brand-100 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-brand-50 pb-3">
              <h3 className="font-serif font-bold text-gray-950 text-lg">
                {editingProduct ? `Edit "${editingProduct.title}"` : 'Create New Creation Piece'}
              </h3>
              <button
                onClick={() => setProductFormOpen(false)}
                className="p-1 rounded-lg hover:bg-brand-50 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Product Title</label>
                <input
                  type="text"
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="e.g. Traditional Pure Silk Saree"
                  className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 font-medium"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Description</label>
                <textarea
                  rows={3}
                  required
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Describe thread materials, weft lines, origin..."
                  className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Base Price (₹)</label>
                <input
                  type="number"
                  required
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none text-gray-800 font-mono font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Discount (%)</label>
                <input
                  type="number"
                  required
                  value={pDiscount}
                  onChange={(e) => setPDiscount(Number(e.target.value))}
                  className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none text-gray-800 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Category</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="w-full bg-white border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Available Stock</label>
                <input
                  type="number"
                  required
                  value={pStock}
                  onChange={(e) => setPStock(Number(e.target.value))}
                  className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none text-gray-800 font-mono"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono font-bold text-gray-400 uppercase">Product Image</label>
                  <span className="text-[10px] text-brand-600 font-medium">Upload local file or paste link</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-brand-50/30 p-4 rounded-xl border border-brand-100">
                  {/* File Upload Button */}
                  <div className="sm:col-span-2 space-y-3">
                    <div>
                      <span className="text-[10px] text-gray-500 font-mono block mb-1">Option A: Upload Image File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand-100 file:text-brand-800 hover:file:bg-brand-200 cursor-pointer"
                      />
                    </div>
                    
                    <div>
                      <span className="text-[10px] text-gray-500 font-mono block mb-1">Option B: Image URL Link</span>
                      <input
                        type="text"
                        value={pImages[0] || ''}
                        onChange={(e) => setPImages([e.target.value])}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full bg-white border border-brand-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none text-gray-800"
                      />
                    </div>
                  </div>

                  {/* Thumbnail Preview Area */}
                  <div className="flex flex-col items-center justify-center bg-white rounded-lg border border-brand-100 p-2 aspect-square relative group">
                    {pImages[0] ? (
                      <>
                        <img
                          src={pImages[0]}
                          alt="Product preview"
                          className="w-full h-full object-cover rounded"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={() => setPImages([''])}
                          className="absolute -top-1.5 -right-1.5 bg-red-500 text-white p-0.5 rounded-full hover:bg-red-600 transition-colors shadow-md"
                          title="Clear Image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-mono text-center">No Photo Selected</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Real-time Calculated Selling Price Tracker */}
              <div className="col-span-2 bg-brand-50 p-3.5 rounded-xl border border-brand-100 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-mono text-brand-700 block uppercase font-bold">Estimated Selling Price</span>
                  <span className="text-[11px] text-gray-500 font-light mt-0.5 block">Calculated as Base Price minus Coupon/Discount.</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-brand-950 font-mono">
                    ₹{Math.round(pPrice * (1 - pDiscount / 100))}
                  </span>
                  {pDiscount > 0 && (
                    <span className="text-[10px] text-accent-600 font-bold block font-mono">({pDiscount}% Off Applied)</span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="col-span-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-full transition-colors cursor-pointer text-sm shadow-md flex items-center justify-center gap-1.5"
              >
                {editingProduct ? 'Save Product Changes' : 'Publish Product to Live Store'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* STATE-BASED CUSTOM CONFIRMATION MODAL */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[60] p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-brand-100 shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif font-bold text-gray-950 text-lg flex items-center gap-2">
              <span className="p-1.5 bg-red-50 text-red-600 rounded-lg">
                <Trash2 className="w-5 h-5 animate-pulse" />
              </span>
              {confirmModal.title}
            </h3>
            <p className="text-sm text-gray-600 font-light leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border border-gray-200 text-gray-600 text-xs font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
