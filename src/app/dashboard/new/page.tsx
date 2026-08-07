'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

// --- Kitengela Geofencing Config ---
const SHOP_LOCATION = {
  lat: -1.4706, 
  lng: 36.9660, 
  maxRadiusKm: 8.0 
};

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; 
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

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
  rule_id: number;
  item_name: string;
  price: number;
  quantity: number;
}

function NewOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [services, setServices] = useState<ServiceType[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form & Geofencing fields
  const [collectionTime, setCollectionTime] = useState(searchParams.get('date') || '');
  const [deliveryAddress, setDeliveryAddress] = useState(searchParams.get('address') || '');
  
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(
    searchParams.get('lat') ? { lat: parseFloat(searchParams.get('lat')!), lng: parseFloat(searchParams.get('lng')!) } : null
  );
  const [distanceKm, setDistanceKm] = useState<number | null>(
    searchParams.get('dist') ? parseFloat(searchParams.get('dist')!) : null
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Settings for universal header/footer
  const [settings, setSettings] = useState<any>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [servicesRes, settingsRes] = await Promise.all([
          api.get('/services'),
          api.get('/settings')
        ]);
        setServices(servicesRes.data);
        setSettings(settingsRes.data || {});
      } catch (err) {
        console.error('Failed to fetch data', err);
        setError('Could not load services. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleDetectLocation = () => {
    setLocating(true);
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserCoords({ lat, lng });
        const dist = getDistanceFromLatLonInKm(SHOP_LOCATION.lat, SHOP_LOCATION.lng, lat, lng);
        setDistanceKm(Number(dist.toFixed(2)));
        setLocating(false);
      },
      (error) => {
        setLocationError('Please enable location permissions in your browser to verify delivery range.');
        setLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const updateQuantity = (rule: PricingRule, delta: number) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.rule_id === rule.id);
      const currentQty = existing ? existing.quantity : 0;
      const newQty = Math.max(0, currentQty + delta);

      if (newQty === 0) {
        return prevCart.filter(item => item.rule_id !== rule.id);
      }

      if (existing) {
        return prevCart.map(item => 
          item.rule_id === rule.id ? { ...item, quantity: newQty } : item
        );
      }

      return [...prevCart, {
        rule_id: rule.id,
        item_name: rule.item_name,
        price: parseFloat(rule.price),
        quantity: newQty
      }];
    });
  };

  const getQuantity = (ruleId: number) => {
    const item = cart.find(i => i.rule_id === ruleId);
    return item ? item.quantity : 0;
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const isOutOfZone = distanceKm !== null && distanceKm > SHOP_LOCATION.maxRadiusKm;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (distanceKm === null) {
      setError('Please verify your location before submitting your order.');
      return;
    }
    if (isOutOfZone) {
      setError(`Delivery failed: You are ${distanceKm}km away. We only deliver within Kitengela (${SHOP_LOCATION.maxRadiusKm}km radius).`);
      return;
    }
    if (!collectionTime) {
      setError('Please select a collection time.');
      return;
    }
    if (!deliveryAddress) {
      setError('Please provide a delivery address.');
      return;
    }
    if (cart.length === 0) {
      setError('Please add at least one item to your order.');
      return;
    }
    
    setSubmitting(true);
    setError('');

    try {
      await api.post('/customer/orders', {
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id,
          quantity: item.quantity
        })),
        total_amount: totalAmount,
        collection_time: collectionTime,
        delivery_address: deliveryAddress, // Matches backend validation expectation
        latitude: userCoords?.lat || null,
        longitude: userCoords?.lng || null,
        distance: distanceKm
      });

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
      setSubmitting(false);
    }
  };

  const businessName = settings.business_name || 'Fresh Mark';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-[#ffd500] selection:text-[#1a1c4b]">
      
      {/* =========================================
          UNIVERSAL HEADER
      ========================================= */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          
          <Link href="/" className="flex items-center group py-2">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="h-12 sm:h-16 w-auto object-contain group-hover:scale-105 transition-transform" />
            ) : (
              <div className="w-12 h-12 bg-[#1a1c4b] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
                {businessName.substring(0, 2).toUpperCase()}
              </div>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-8 font-bold text-sm text-slate-600">
            <Link href="/" className="hover:text-[#1a1c4b] transition-colors">Home</Link>
            <Link href="/services" className="hover:text-[#1a1c4b] transition-colors">Services</Link>
            <Link href="/pricing" className="hover:text-[#1a1c4b] transition-colors">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1a1c4b] transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard"
              className="text-xs font-bold text-slate-600 hover:text-[#1a1c4b] px-4 py-2.5 rounded-xl bg-slate-100 transition-colors"
            >
              ← Back to Dashboard
            </Link>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-[#1a1c4b] focus:outline-none"
              aria-label="Toggle Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path>
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl py-6 px-6 space-y-4">
            <nav className="flex flex-col space-y-3 font-bold text-slate-700 text-base">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="py-2 px-3 rounded-xl hover:bg-slate-50">Home</Link>
              <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="py-2 px-3 rounded-xl hover:bg-slate-50">Services</Link>
              <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="py-2 px-3 rounded-xl hover:bg-slate-50">Pricing</Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="py-2 px-3 rounded-xl hover:bg-slate-50">Contact</Link>
            </nav>
          </div>
        )}
      </header>

      {/* =========================================
          MAIN CONTENT
      ========================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto py-12 px-4 sm:px-6">
        
        <div className="mb-8">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-1">Order Placement</span>
          <h1 className="text-3xl font-black text-[#1a1c4b]">Schedule & Select Items</h1>
          <p className="text-slate-500 text-sm mt-1">Verify your Kitengela location range, set pickup time, and select your garments.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm border border-red-100 font-medium mb-8">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left side: Location Verification & Logistics */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Geofencing Verification Card */}
            <div className="bg-white p-8 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.04)] border border-slate-100 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-[#1a1c4b]">Delivery Zone Verification</h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">Kitengela Only</span>
              </div>
              <p className="text-xs text-slate-500">We require location verification to ensure we can pick up and deliver within our Kitengela service range (&le; 8km).</p>
              
              <div>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={locating}
                  className={`w-full group rounded-2xl p-4 transition-all font-bold text-sm ${
                    distanceKm !== null 
                      ? isOutOfZone 
                        ? 'bg-red-50 border-2 border-red-200 text-red-700' 
                        : 'bg-emerald-50 border-2 border-emerald-200 text-emerald-800'
                      : 'bg-[#1a1c4b] hover:bg-indigo-900 text-white shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-center gap-3">
                    {locating ? (
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : distanceKm !== null ? (
                      <span>
                        {isOutOfZone ? `Outside Delivery Zone (${distanceKm}km away) ❌` : `Within Kitengela Zone (${distanceKm}km away) ✅`}
                      </span>
                    ) : (
                      <>
                        <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ffd500] opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-[#ffd500]"></span></span>
                        <span>Detect My Location for Delivery</span>
                      </>
                    )}
                  </div>
                </button>
                {locationError && <p className="text-red-500 text-xs mt-2 font-semibold text-center">{locationError}</p>}
                {isOutOfZone && (
                  <p className="text-red-600 text-xs mt-2 font-bold text-center">
                    Sorry! You are outside our delivery radius. Orders can only be placed within Kitengela.
                  </p>
                )}
              </div>
            </div>

            {/* Pickup Logistics Card */}
            <div className="bg-white p-8 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.04)] border border-slate-100 space-y-4">
              <h2 className="text-xl font-black text-[#1a1c4b] mb-4">Pickup Logistics</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Collection Time</label>
                  <input 
                    type="datetime-local" 
                    required
                    value={collectionTime}
                    onChange={(e) => setCollectionTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none font-medium text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Delivery Address / Landmark</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Total Station, Jamii Estate"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none font-medium text-slate-700"
                  />
                </div>
              </div>
            </div>

            {/* Services Cards */}
            {loading ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Loading service menu...</p>
              </div>
            ) : (
              services.map(service => (
                <div key={service.id} className="bg-white p-8 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.04)] border border-slate-100">
                  <h2 className="text-2xl font-black text-[#1a1c4b] mb-6">{service.name}</h2>
                  
                  <div className="space-y-4 divide-y divide-slate-50">
                    {service.pricing_rules?.map(rule => (
                      <div key={rule.id} className="pt-4 flex justify-between items-center first:pt-0 first:border-0">
                        <div>
                          <p className="font-bold text-slate-800 text-base">{rule.item_name}</p>
                          <p className="text-sm font-black text-[#1a1c4b] mt-0.5">KES {parseFloat(rule.price).toLocaleString()}</p>
                        </div>
                        
                        <div className="flex items-center gap-3 bg-slate-50 rounded-2xl p-1.5 border border-slate-200">
                          <button 
                            type="button"
                            onClick={() => updateQuantity(rule, -1)}
                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white shadow-sm text-slate-700 font-black hover:text-[#1a1c4b] hover:bg-slate-100 transition-all border border-slate-200"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-black text-slate-900">
                            {getQuantity(rule.id)}
                          </span>
                          <button 
                            type="button"
                            onClick={() => updateQuantity(rule, 1)}
                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white shadow-sm text-slate-700 font-black hover:text-[#1a1c4b] hover:bg-slate-100 transition-all border border-slate-200"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                    {(!service.pricing_rules || service.pricing_rules.length === 0) && (
                      <p className="text-sm text-slate-400 italic pt-2">No items configured for this service yet.</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right side: Sticky Order Summary */}
          <div className="lg:col-span-1 sticky top-28">
            <div className="bg-white p-8 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100">
              <h3 className="text-xl font-black text-[#1a1c4b] mb-6 border-b border-slate-100 pb-4">Order Summary</h3>
              
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <span className="text-3xl mb-2 block">🛒</span>
                  <p className="text-slate-400 text-sm font-medium">Your cart is empty.</p>
                  <p className="text-slate-400 text-xs mt-1">Select items on the left to begin.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1 space-y-3">
                    {cart.map(item => (
                      <div key={item.rule_id} className="pt-3 text-sm flex justify-between items-center first:pt-0">
                        <div>
                          <p className="font-bold text-slate-800">{item.item_name}</p>
                          <p className="text-xs text-slate-400">{item.quantity}x @ KES {item.price.toLocaleString()}</p>
                        </div>
                        <span className="font-black text-[#1a1c4b]">KES {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                    <span className="font-bold text-slate-500 uppercase tracking-wider text-xs">Total Estimated</span>
                    <span className="text-2xl font-black text-[#1a1c4b] tabular-nums">KES {totalAmount.toLocaleString()}</span>
                  </div>

                  <button 
                    type="submit"
                    disabled={submitting || isOutOfZone || distanceKm === null}
                    className={`w-full font-black py-4 rounded-2xl transition-all shadow-lg text-sm tracking-wide ${
                      isOutOfZone || distanceKm === null 
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                        : 'bg-[#1a1c4b] hover:bg-indigo-900 text-white shadow-indigo-950/20'
                    }`}
                  >
                    {submitting ? 'PROCESSING ORDER...' : isOutOfZone ? 'OUT OF DELIVERY ZONE' : distanceKm === null ? 'VERIFY LOCATION FIRST' : 'CONFIRM & SUBMIT ORDER'}
                  </button>
                </div>
              )}
            </div>
          </div>

        </form>
      </main>

      {/* =========================================
          UNIVERSAL FOOTER
      ========================================= */}
      <footer className="bg-[#1a1c4b] text-slate-300 pt-20 pb-10 border-t border-indigo-950 relative overflow-hidden mt-20">
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 relative z-10">
          
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="h-10 w-auto object-contain brightness-0 invert opacity-95" />
              ) : (
                <div className="w-10 h-10 bg-[#ffd500] text-[#1a1c4b] rounded-xl flex items-center justify-center font-black text-lg">
                  {businessName.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <p className="text-sm text-indigo-100/70 leading-relaxed">
              Premium laundry and dry cleaning services delivered right to your door. Freshness guaranteed.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Services</h4>
            <ul className="space-y-2.5 text-sm text-indigo-100/80">
              <li><Link href="/services" className="hover:text-white transition-colors">Wash & Fold</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Dry Cleaning</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Ironing Only</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Commercial Laundry</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Company</h4>
            <ul className="space-y-2.5 text-sm text-indigo-100/80">
              <li><Link href="/" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing Info</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Customer Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Contact Info</h4>
            <ul className="space-y-3 text-sm text-indigo-100/80">
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#ffd500] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                <span>{settings.contact_phone || '+254 700 000 000'}</span>
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#ffd500] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <span>{settings.contact_email || 'info@freshmark.co.ke'}</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 border-t border-indigo-950 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-indigo-100/60 relative z-10">
          <p>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Order Form...</p>
        </div>
      </div>
    }>
      <NewOrderContent />
    </Suspense>
  );
}