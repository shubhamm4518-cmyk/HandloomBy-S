import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Order } from '../types';
import { User, Phone, MapPin, ClipboardList, CheckCircle, Truck, PackageCheck, AlertCircle } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, profile, updateProfileDetails, toggleAdminRole } = useAuth();
  const navigate = useNavigate();

  // Inputs state
  const [displayName, setDisplayName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [address, setAddress] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  
  // Status message state
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    setDisplayName(profile?.displayName || '');
    
    const rawPhone = profile?.phone || '';
    if (rawPhone.startsWith('+')) {
      const match = rawPhone.match(/^(\+\d+)/);
      if (match) {
        setCountryCode(match[1]);
        const cleaned = rawPhone.replace(match[1], '').replace(/\D/g, '');
        setPhoneDigits(cleaned.slice(0, 10));
      } else {
        setPhoneDigits(rawPhone.replace(/\D/g, '').slice(0, 10));
      }
    } else {
      setPhoneDigits(rawPhone.replace(/\D/g, '').slice(0, 10));
    }

    setAddress(profile?.address || '');

    // Fetch user orders
    const fetchUserOrders = async () => {
      setLoadingOrders(true);
      try {
        const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
        let snap;
        try {
          snap = await getDocs(q);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, 'orders');
          return;
        }
        const orderList: Order[] = [];
        
        snap.forEach((docSnap) => {
          orderList.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });

        // Sort by date newest first
        orderList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(orderList);
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchUserOrders();
  }, [user, profile, navigate]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (phoneDigits && phoneDigits.length !== 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    setUpdating(true);
    try {
      const combinedPhone = phoneDigits ? `${countryCode} ${phoneDigits}` : '';
      await updateProfileDetails(displayName, combinedPhone, address);
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 4000);
    } catch (e) {
      console.error('Error updating details:', e);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Pending': return 'bg-amber-100 text-amber-800';
      case 'Confirmed': return 'bg-blue-100 text-blue-800';
      case 'Shipped': return 'bg-indigo-100 text-indigo-800';
      case 'Delivered': return 'bg-emerald-100 text-emerald-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusStepIndex = (status: Order['status']) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Confirmed': return 2;
      case 'Shipped': return 3;
      case 'Delivered': return 4;
      default: return 0;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 font-sans" id="profile-page">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-950">My Customer Account</h1>
          <p className="text-sm text-gray-500 font-light mt-1">
            Modify shipping defaults or track active loom orders.
          </p>
        </div>

        {/* Super Tester Mode Toggle */}
        <div className="flex items-center gap-3 bg-brand-100 p-4 rounded-2xl border border-brand-200">
          <div>
            <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">Tester Access</span>
            <span className="text-xs text-gray-700 font-bold">Role: {profile?.role}</span>
          </div>
          <button
            onClick={toggleAdminRole}
            className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-1.5 px-3 rounded-full shadow-sm cursor-pointer"
          >
            Switch Role
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Update Details form */}
        <aside className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm h-fit space-y-6">
          <h2 className="text-lg font-serif font-bold text-gray-950 border-b border-brand-50 pb-2 flex items-center gap-2">
            <User className="w-5 h-5 text-brand-600" /> Default Shipping defaults
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-400 uppercase">My Full Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Name"
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-400 uppercase">Contact Number</label>
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800 font-mono w-[85px] shrink-0"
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
                  value={phoneDigits}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/\D/g, '');
                    if (clean.length <= 10) {
                      setPhoneDigits(clean);
                    }
                  }}
                  placeholder="ex.0000000000"
                  maxLength={10}
                  className="flex-grow bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800 font-mono tracking-wider"
                />
              </div>
              <span className="text-[10px] text-gray-400 font-mono block">Only numbers up to 10 digits and country code.</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-400 uppercase">Shipping Address</label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, st. name, city..."
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={updating}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs py-2.5 px-4 rounded-full transition-colors cursor-pointer"
            >
              {updating ? 'Updating...' : 'Save Default Address'}
            </button>

            {updateSuccess && (
              <p className="text-xs text-emerald-600 font-mono text-center animate-pulse">
                ✓ Default address updated!
              </p>
            )}
          </form>
        </aside>

        {/* Right 2 Cols: Order histories */}
        <section className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-950 border-b border-brand-50 pb-2 flex items-center gap-2">
            <ClipboardList className="w-5.5 h-5.5 text-brand-600" /> My Orders ({orders.length})
          </h2>

          {loadingOrders ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white p-6 border border-brand-50 rounded-2xl animate-pulse space-y-4">
                  <div className="h-4 bg-brand-100 w-1/4 rounded"></div>
                  <div className="h-3 bg-brand-100 w-1/2 rounded"></div>
                  <div className="h-10 bg-brand-100 rounded"></div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-brand-100 text-center space-y-4">
              <ClipboardList className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="font-serif font-bold text-gray-900 text-lg">No Orders placed yet</h3>
              <p className="text-sm text-gray-500 font-light max-w-sm mx-auto leading-relaxed">
                You haven't purchased any of our handloom masterpieces yet. Our loom is eager to weave for you!
              </p>
              <Link to="/products" className="bg-brand-600 text-white font-semibold text-xs py-2.5 px-6 rounded-full inline-block">
                Start Browsing
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const stepIdx = getStatusStepIndex(order.status);

                return (
                  <div key={order.id} className="bg-white rounded-2xl border border-brand-100 shadow-sm overflow-hidden" id={`order-${order.id}`}>
                    {/* Upper order state headers */}
                    <div className="bg-brand-50/50 p-4 border-b border-brand-50 flex flex-wrap justify-between items-center gap-4 text-xs font-mono text-gray-500">
                      <div>
                        ORDER ID: <span className="font-bold text-gray-950">{order.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                      <div>
                        DATE: <span className="font-bold text-gray-950">{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div>
                        TOTAL AMOUNT: <span className="font-bold text-brand-900 font-serif">₹{order.totalAmount}</span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Ordered items listing */}
                    <div className="p-5 space-y-4">
                      <div className="space-y-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-4 text-xs">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-12 h-12 object-cover rounded-lg border border-brand-50"
                            />
                            <div className="flex-1">
                              <span className="font-serif font-bold text-gray-950 block">{item.title}</span>
                              <span className="text-gray-400 font-mono">Qty: {item.quantity} × ₹{item.price}</span>
                            </div>
                            <span className="font-mono font-bold text-gray-950 shrink-0">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Visual status tracking timeline (except if cancelled) */}
                      {order.status !== 'Cancelled' ? (
                        <div className="pt-6 border-t border-brand-50">
                          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block mb-4">
                            Logistics Progress
                          </span>
                          
                          <div className="grid grid-cols-4 gap-2 relative">
                            {/* Running Line backplane */}
                            <div className="absolute top-4 left-[12%] right-[12%] h-1 bg-brand-100 z-0">
                              <div
                                className="bg-brand-600 h-full transition-all duration-500"
                                style={{ width: `${(Math.max(0, stepIdx - 1) / 3) * 100}%` }}
                              />
                            </div>

                            {/* Timeline Node items */}
                            {[
                              { label: 'Pending', desc: 'Placed', icon: CheckCircle, step: 1 },
                              { label: 'Confirmed', desc: 'Processed', icon: ClipboardList, step: 2 },
                              { label: 'Shipped', desc: 'On Loom Transit', icon: Truck, step: 3 },
                              { label: 'Delivered', desc: 'Saree Arrived', icon: PackageCheck, step: 4 }
                            ].map((node) => {
                              const active = stepIdx >= node.step;
                              const NodeIcon = node.icon;

                              return (
                                <div key={node.label} className="flex flex-col items-center relative z-10">
                                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shadow-sm transition-colors ${active ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-brand-100 text-gray-300'}`}>
                                    <NodeIcon className="w-4 h-4" />
                                  </div>
                                  <span className={`text-[10px] font-bold uppercase mt-2 block tracking-wider ${active ? 'text-brand-900' : 'text-gray-400'}`}>
                                    {node.label}
                                  </span>
                                  <span className="text-[9px] text-gray-400 font-light mt-0.5 text-center leading-tight">
                                    {node.desc}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-800 text-xs">
                          <AlertCircle className="w-5 h-5 shrink-0" />
                          <div>
                            <span className="font-bold">This order was cancelled</span>
                            <span className="block text-red-600 font-light mt-0.5">
                              If payment was transferred via UPI, we initiate refund within 24 hours. Contact our WhatsApp +91 93265 80155.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Display live Tracking Details */}
                      {order.trackingNumber && order.status !== 'Cancelled' && (
                        <div className="bg-brand-50 border border-brand-100 p-3 rounded-xl flex justify-between items-center text-xs font-mono text-gray-600">
                          <span>LOGISTICS CARRIER: HandloomByShravani Logistics</span>
                          <span>TRACKING ID: <span className="font-bold text-gray-800">{order.trackingNumber}</span></span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
