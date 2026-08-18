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
  const [settings, setSettings] = useState<any>({});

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
        delivery_address: deliveryAddress,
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-medium">Loading Order Form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 pb-20">
      
      {/* APP-STYLE HEADER */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard"
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            </Link>
            <span className="font-semibold text-slate-900">New Order</span>
          </div>
          
          <div className="flex items-center">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="h-8 w-auto object-contain" />
            ) : (
              <span className="font-bold text-slate-900">{businessName}</span>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto pt-8 px-4 sm:px-6">
        
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Schedule Pickup</h1>
          <p className="text-slate-500 text-sm mt-1">Provide your location details and select the items you need cleaned.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-100 font-medium mb-6 flex items-center gap-3">
            <svg className="w-5 h-5 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT SIDE: DETAILS & ITEMS */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Logistics */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">1</div>
                <h2 className="text-lg font-semibold">Pickup Logistics</h2>
              </div>
              
              <div className="space-y-6">
                {/* Location Verifier */}
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-slate-700 block">Delivery Zone Verification</label>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded">Kitengela Only</span>
                  </div>
                  
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={locating}
                    className={`w-full rounded-xl py-3 px-4 transition-all font-semibold text-sm flex items-center justify-center gap-2 border ${
                      distanceKm !== null 
                        ? isOutOfZone 
                          ? 'bg-red-50 border-red-200 text-red-700' 
                          : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-900 hover:bg-slate-800 text-white border-transparent shadow-sm'
                    }`}
                  >
                    {locating ? (
                      <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Locating...</>
                    ) : distanceKm !== null ? (
                      isOutOfZone ? (
                        <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg> Outside Delivery Zone ({distanceKm}km away)</>
                      ) : (
                        <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg> Verified within Zone ({distanceKm}km away)</>
                      )
                    ) : (
                      <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Detect My Location</>
                    )}
                  </button>
                  {locationError && <p className="text-red-500 text-xs mt-2 font-medium">{locationError}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Collection Time</label>
                    <input 
                      type="datetime-local" 
                      required
                      value={collectionTime}
                      onChange={(e) => setCollectionTime(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Address / Landmark</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Total Station, Jamii Estate"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Services & Items */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">2</div>
                <h2 className="text-lg font-semibold">Select Services</h2>
              </div>

              <div className="space-y-8">
                {services.map(service => (
                  <div key={service.id}>
                    <h3 className="text-sm font-bold text-slate-900 bg-slate-50 py-2 px-3 rounded-md mb-3 border border-slate-100">
                      {service.name}
                    </h3>
                    <div className="space-y-2">
                      {service.pricing_rules?.map(rule => (
                        <div key={rule.id} className="flex justify-between items-center py-2 px-1 border-b border-slate-100 last:border-0">
                          <div>
                            <p className="font-medium text-slate-800 text-sm">{rule.item_name}</p>
                            <p className="text-xs font-semibold text-slate-500 mt-0.5">KES {parseFloat(rule.price).toLocaleString()}</p>
                          </div>
                          
                          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-1">
                            <button 
                              type="button"
                              onClick={() => updateQuantity(rule, -1)}
                              className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-50 text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"></path></svg>
                            </button>
                            <span className="w-4 text-center font-semibold text-sm text-slate-900">
                              {getQuantity(rule.id)}
                            </span>
                            <button 
                              type="button"
                              onClick={() => updateQuantity(rule, 1)}
                              className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-50 text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!service.pricing_rules || service.pricing_rules.length === 0) && (
                        <p className="text-xs text-slate-400 italic px-2">No items available.</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: CART SUMMARY */}
          <div className="lg:col-span-1 lg:sticky lg:top-24">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
              <h3 className="text-base font-semibold text-slate-900 mb-4 pb-4 border-b border-slate-100">Order Summary</h3>
              
              {cart.length === 0 ? (
                <div className="text-center py-10">
                  <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-300">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                  </div>
                  <p className="text-slate-500 text-sm">Your cart is empty.</p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-2 space-y-3 mb-6">
                    {cart.map(item => (
                      <div key={item.rule_id} className="pt-3 flex justify-between items-start first:pt-0">
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{item.item_name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{item.quantity}x @ KES {item.price.toLocaleString()}</p>
                        </div>
                        <span className="font-semibold text-slate-900 text-sm">KES {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-auto">
                    <div className="border-t border-slate-200 pt-4 pb-6 flex justify-between items-center">
                      <span className="font-medium text-slate-500 text-sm">Total Estimate</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums">KES {totalAmount.toLocaleString()}</span>
                    </div>

                    <button 
                      type="submit"
                      disabled={submitting || isOutOfZone || distanceKm === null}
                      className={`w-full font-semibold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 ${
                        isOutOfZone || distanceKm === null 
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                      }`}
                    >
                      {submitting ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Processing...</>
                      ) : isOutOfZone ? (
                        'Outside Delivery Zone'
                      ) : distanceKm === null ? (
                        'Verify Location First'
                      ) : (
                        'Submit Order Request'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </form>
      </main>

    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-medium">Loading Order Form...</p>
        </div>
      </div>
    }>
      <NewOrderContent />
    </Suspense>
  );
}