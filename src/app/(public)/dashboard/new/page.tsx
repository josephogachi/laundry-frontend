'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface PricingRule {
  id: number;
  item_name: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  pricing_rules: PricingRule[];
}

interface CartItem {
  unique_id: string;
  rule_id: number;
  item_name: string;
  price: number;
  quantity: number;
}

interface CustomerProfile {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  loyalty_balance: number;
  referral_code: string;
  email_verified_at: string | null;
}

// --- Store Configuration for Geofencing ---
const STORE_LAT = -1.5818; // Default Kitengela Latitude
const STORE_LNG = 36.9614; // Default Kitengela Longitude
const MAX_RADIUS_KM = 15;  // Maximum pickup radius in kilometers

// --- Distance Calculation (Haversine Formula) ---
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// --- Upgraded Premium Icon Set ---
const Icon = {
  ArrowLeft: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12 19 5 12 12 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ShoppingBag: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  MapPin: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  CheckCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="22 4 12 14.01 9 11.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  AlertTriangle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="9" x2="12" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="17" x2="12.01" y2="17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Award: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function NewOnlineOrderPage() {
  const router = useRouter();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form inputs & Geolocation
  const [pickupTime, setPickupTime] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  
  // Loyalty redemption state
  const [useLoyalty, setUseLoyalty] = useState(false);
  
  // Geofencing & UI States
  const [isWithinZone, setIsWithinZone] = useState<boolean | null>(null);
  const [locationStatus, setLocationStatus] = useState('Detecting location...');
  const [showOutOfZoneModal, setShowOutOfZoneModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('customer_token') || localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // Check URL parameters for redeem flag
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('redeem') === 'true') {
      setUseLoyalty(true);
    }

    // Verify user coordinates and geofence radius
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;
          
          setLatitude(userLat);
          setLongitude(userLng);
          
          const distance = calculateDistance(STORE_LAT, STORE_LNG, userLat, userLng);
          
          if (distance <= MAX_RADIUS_KM) {
            setIsWithinZone(true);
            setLocationStatus('Location verified within service zone.');
          } else {
            setIsWithinZone(false);
            setLocationStatus(`You are outside our ${MAX_RADIUS_KM}km pickup radius.`);
            setShowOutOfZoneModal(true);
          }
        },
        (error) => {
          console.warn('Geolocation error:', error.message);
          setIsWithinZone(false);
          setLocationStatus('Please enable location access to verify service radius.');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setIsWithinZone(false);
      setLocationStatus('Geolocation is not supported by your browser.');
    }

    const fetchData = async () => {
      try {
        const [servicesRes, profileRes] = await Promise.all([
          api.get('/services'),
          api.get('/customer/me')
        ]);
        setServices(servicesRes.data);
        setCustomer(profileRes.data);
      } catch (err) {
        console.error('Failed to load catalog or customer profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const addToCart = (rule: PricingRule) => {
    const existing = cart.findIndex(item => item.rule_id === rule.id);
    if (existing >= 0) {
      const updated = [...cart];
      updated[existing].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, {
        unique_id: Math.random().toString(36).substring(2, 11),
        rule_id: rule.id,
        item_name: rule.item_name,
        price: parseFloat(rule.price),
        quantity: 1
      }]);
    }
  };

  const removeFromCart = (unique_id: string) => {
    setCart(cart.filter(item => item.unique_id !== unique_id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Loyalty calculations (1 pt = 0.40 KES)
  const loyaltyPoints = Number(customer?.loyalty_balance || 0);
  const loyaltyDiscountKsh = useLoyalty ? Math.min(subtotal, loyaltyPoints * 0.40) : 0;
  const finalTotal = Math.max(0, subtotal - loyaltyDiscountKsh);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');
    
    if (cart.length === 0) return setOrderError('Please add at least one item to your bag.');
    if (latitude === null || longitude === null || !isWithinZone) {
      setShowOutOfZoneModal(true);
      return;
    }
    
    setSubmitting(true);
    try {
      await api.post('/customer/orders', {
        collection_time: pickupTime,
        delivery_address: address,
        latitude: latitude,
        longitude: longitude,
        use_loyalty_points: useLoyalty,
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id,
          quantity: item.quantity,
          price: item.price
        }))
      });
      
      setShowSuccessModal(true);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to submit order. Please try again.';
      setOrderError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex justify-center items-center w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-[#f97316] border-t-transparent animate-spin"></div>
          </div>
          <span className="font-semibold text-[11px] text-slate-500 uppercase tracking-widest">Loading Catalog</span>
        </div>
      </div>
    );
  }

  const inputClass = "w-full border border-slate-200 bg-white rounded-xl px-4 py-3 text-[13px] font-medium outline-none focus:ring-2 focus:ring-[#f97316]/20 focus:border-[#f97316] transition-all text-slate-900 shadow-sm placeholder:text-slate-400";

  return (
    <div className="w-full font-sans text-slate-800 bg-[#F4F6F8] min-h-screen pt-24 sm:pt-28 pb-16">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-6">
        
        {/* =========================================
            1. PREMIUM PAGE HEADER
        ========================================= */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-gradient-to-br from-indigo-50 to-orange-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
          <div className="relative z-10">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1C4B] tracking-tight mb-1.5">
              Schedule Pickup
            </h1>
            <p className="text-[13px] text-slate-500 font-medium">
              Select your garments, set a collection time, and we'll handle the rest.
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => router.push('/dashboard')} 
            className="relative z-10 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 flex items-center gap-2"
          >
            <Icon.ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>

        {/* Location Status Pill */}
        <div className={`p-4 rounded-2xl border text-[13px] font-bold flex items-center gap-3 transition-colors shadow-sm ${
          isWithinZone === true ? 'bg-emerald-50/80 text-emerald-800 border-emerald-200/60' : 
          isWithinZone === false ? 'bg-rose-50/80 text-rose-800 border-rose-200/60' : 
          'bg-amber-50/80 text-amber-800 border-amber-200/60'
        }`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            isWithinZone === true ? 'bg-emerald-100 text-emerald-600' : 
            isWithinZone === false ? 'bg-rose-100 text-rose-600' : 
            'bg-amber-100 text-amber-600'
          }`}>
            <Icon.MapPin className="w-4 h-4" />
          </div>
          <span>{locationStatus}</span>
        </div>

        {/* =========================================
            2. MAIN ORDER INTERFACE (GRID)
        ========================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Service Menu (Left 2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            {services.map(service => (
              <div key={service.id} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/60">
                <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#f97316] shadow-sm"></div>
                  <h3 className="text-lg font-bold text-[#1A1C4B] tracking-tight">{service.name}</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.pricing_rules?.map(rule => (
                    <button 
                      type="button"
                      key={rule.id} 
                      onClick={() => addToCart(rule)} 
                      className="p-4 text-left border border-slate-100 hover:border-orange-200 bg-slate-50/50 hover:bg-orange-50/30 rounded-xl transition-all shadow-sm hover:shadow-md group flex justify-between items-center"
                    >
                      <div>
                        <p className="text-[13px] font-bold text-slate-700 group-hover:text-[#1A1C4B] transition-colors">{rule.item_name}</p>
                        <p className="text-[11px] text-slate-500 font-medium mt-1 tabular-nums">KES {parseFloat(rule.price).toLocaleString()}</p>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:bg-[#f97316] group-hover:border-[#f97316] group-hover:text-white text-slate-400 flex items-center justify-center font-bold transition-colors shrink-0 ml-3 shadow-sm">
                        <Icon.Plus className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cart & Checkout Form (Right Sidebar) */}
          <div className="w-full">
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/60 sticky top-28">
              <h2 className="text-base font-bold text-[#1A1C4B] mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <Icon.ShoppingBag className="w-5 h-5 text-[#f97316]" />
                Your Bag ({cart.reduce((sum, i) => sum + i.quantity, 0)})
              </h2>
              
              <div className="space-y-3 max-h-64 overflow-y-auto mb-6 pr-2 custom-scrollbar">
                {cart.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                    <Icon.ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-[13px] text-slate-600 font-bold">Your bag is empty</p>
                    <p className="text-[11px] text-slate-400 mt-1 font-medium">Select items from the catalog.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.unique_id} className="flex justify-between items-center bg-slate-50/80 p-3.5 rounded-xl border border-slate-100 group hover:border-slate-200 transition-colors">
                      <div>
                        <p className="text-[13px] font-bold text-[#1A1C4B]">
                          {item.item_name} <span className="text-[#f97316] ml-1 bg-orange-100 px-1.5 py-0.5 rounded-md text-[10px]">x{item.quantity}</span>
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium tabular-nums mt-1">KES {(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                      <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-rose-500 p-2 rounded-lg hover:bg-rose-50 transition-colors" title="Remove Item">
                        <Icon.X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Loyalty Redemption Section */}
              {loyaltyPoints > 0 && (
                <div className="mb-6 p-4 bg-gradient-to-br from-orange-50 to-orange-100/40 border border-orange-200/60 rounded-xl shadow-inner">
                  <div className="flex items-center gap-2 text-orange-800 mb-2.5">
                    <Icon.Award className="w-4 h-4" />
                    <span className="text-[13px] font-bold tracking-tight">Loyalty Points ({loyaltyPoints.toLocaleString()} available)</span>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center">
                      <input 
                        type="checkbox" 
                        checked={useLoyalty} 
                        onChange={e => setUseLoyalty(e.target.checked)}
                        className="peer sr-only" 
                      />
                      <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#f97316]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#f97316]"></div>
                    </div>
                    <span className="text-[11px] text-slate-700 font-bold">
                      Redeem & Save KES {(loyaltyPoints * 0.40).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </label>
                </div>
              )}

              <form onSubmit={handleSubmitOrder} className="space-y-5 pt-5 border-t border-slate-100">
                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center text-[13px] text-slate-500 font-medium">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-bold text-slate-700">KES {subtotal.toLocaleString()}</span>
                  </div>
                  {useLoyalty && loyaltyDiscountKsh > 0 && (
                    <div className="flex justify-between items-center text-[13px] text-emerald-600 font-bold">
                      <span>Loyalty Discount</span>
                      <span className="tabular-nums">- KES {loyaltyDiscountKsh.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-3 mt-1 border-t border-slate-200 font-bold text-[#1A1C4B]">
                    <span className="text-[11px] uppercase tracking-widest text-slate-500">Total Due</span>
                    <span className="text-lg tabular-nums tracking-tight">KES {finalTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                {orderError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold p-3.5 rounded-xl shadow-inner">
                    {orderError}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Pickup Time</label>
                  <input 
                    type="datetime-local" 
                    required 
                    className={inputClass}
                    value={pickupTime}
                    onChange={e => setPickupTime(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Pickup Address / Room</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Room 302 or Home Address"
                    className={inputClass}
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting || cart.length === 0 || isWithinZone === false} 
                  className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-bold py-3.5 rounded-xl text-[13px] uppercase tracking-widest transition-all shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:translate-y-0 mt-4"
                >
                  {submitting && <Icon.Spinner className="w-4 h-4" />}
                  {submitting ? 'Submitting...' : 'Request Pickup'}
                </button>
                
                {isWithinZone === false && (
                  <p className="text-[11px] text-center text-rose-600 font-bold mt-3">
                    Orders disabled: Outside delivery radius.
                  </p>
                )}
              </form>
            </div>
          </div>

        </div>
      </main>

      {/* =========================================
          3. PROFESSIONAL MODALS
      ========================================= */}

      {/* Out of Zone Modal */}
      {showOutOfZoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-200 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500"></div>
            <div className="w-16 h-16 bg-rose-50 text-rose-500 border-4 border-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-5 -mt-2">
              <Icon.AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1C4B] mb-2 tracking-tight">Outside Service Area</h2>
            <p className="text-[13px] text-slate-500 mb-8 font-medium leading-relaxed">
              We currently only offer pickup and delivery services within a <strong>{MAX_RADIUS_KM}km radius</strong> of Kitengela Town. Your current location is outside this zone. You are still welcome to drop off your garments at our store!
            </p>
            <button
              onClick={() => setShowOutOfZoneModal(false)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest transition-colors"
            >
              Okay, Understood
            </button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-200 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500"></div>
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 border-4 border-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-5 -mt-2">
              <Icon.CheckCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1C4B] mb-2 tracking-tight">Pickup Requested!</h2>
            <p className="text-[13px] text-slate-500 mb-8 font-medium leading-relaxed">
              Your order has been placed successfully. Our dispatch team will collect your items from your specified location shortly.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full bg-[#1A1C4B] hover:bg-[#25286a] text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
            >
              Track My Order
            </button>
          </div>
        </div>
      )}

    </div>
  );
}