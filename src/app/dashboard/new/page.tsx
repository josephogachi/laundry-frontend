'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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

const Icon = {
  ArrowLeft: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="19" y1="12" x2="5" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12 19 5 12 12 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ShoppingBag: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" strokeLinecap="round" strokeLinejoin="round" />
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
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [settings, setSettings] = useState<any>({});

  const [pickupTime, setPickupTime] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('customer_token') || localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const fetchData = async () => {
      try {
        const [servicesRes, settingsRes] = await Promise.all([
          api.get('/services'),
          api.get('/settings').catch(() => ({ data: {} }))
        ]);
        setServices(servicesRes.data);
        setSettings(settingsRes.data || {});
      } catch (err) {
        console.error('Failed to load order data', err);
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

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return alert('Please add at least one item.');
    
    setSubmitting(true);
    try {
      await api.post('/customer/orders', {
        collection_time: pickupTime,
        delivery_address: address,
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id,
          quantity: item.quantity,
          price: item.price
        }))
      });
      
      alert('Pickup request submitted successfully!');
      router.push('/customer/dashboard');
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.message || 'Failed to submit order'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <span className="font-bold text-xs text-slate-500 uppercase tracking-widest">Preparing Order Portal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full font-sans text-slate-800 bg-slate-50 min-h-screen flex flex-col selection:bg-[#1a1c4b] selection:text-white">
      
      {/* =========================================
          1. HEADER
      ========================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-black text-[#1a1c4b] tracking-tight">FreshMark<span className="text-[#ffd500]">.</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
            <Link href="/" className="hover:text-[#1a1c4b] transition-colors">Home</Link>
            <Link href="/services" className="hover:text-[#1a1c4b] transition-colors">Services</Link>
            <Link href="/track" className="hover:text-[#1a1c4b] transition-colors">Track Order</Link>
            <Link href="/customer/dashboard" className="hover:text-[#1a1c4b] transition-colors">Dashboard</Link>
          </nav>
          <div className="flex items-center gap-3">
            <button 
              type="button" 
              onClick={() => router.back()} 
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-full text-xs transition-all flex items-center gap-2"
            >
              <Icon.ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>
        </div>
      </header>

      {/* =========================================
          2. ABSTRACT HERO BANNER
      ========================================= */}
      <section className="relative bg-[#1a1c4b] pt-20 pb-36 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/30 rounded-full blur-[100px]"></div>
        <div className="absolute top-10 -right-20 w-[500px] h-[500px] bg-[#ffd500]/10 rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(white 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#ffd500] bg-white/10 px-3.5 py-1.5 rounded-full mb-4 inline-block">Online Booking</span>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">Schedule Your Laundry Pickup</h1>
          <p className="text-indigo-100/80 max-w-lg mx-auto text-sm font-medium">Select your desired garments below, add your pickup timing, and our team will handle the rest.</p>
        </div>
      </section>

      {/* =========================================
          3. MAIN ORDER INTERFACE
      ========================================= */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 -mt-20 relative z-20 pb-20 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Service Menu (Left 2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-sm font-black text-[#1a1c4b] uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ffd500]"></span>
              Select Items From Catalog
            </h2>
            
            {services.map(service => (
              <div key={service.id} className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-[0_10px_30px_rgb(0,0,0,0.04)] border border-slate-100">
                <h3 className="text-lg font-black text-[#1a1c4b] mb-4">{service.name}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.pricing_rules?.map(rule => (
                    <button 
                      type="button"
                      key={rule.id} 
                      onClick={() => addToCart(rule)} 
                      className="p-4 text-left border border-slate-100 hover:border-[#1a1c4b] bg-slate-50/50 hover:bg-white rounded-2xl transition-all group shadow-sm flex justify-between items-center"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#1a1c4b]">{rule.item_name}</p>
                        <p className="text-xs text-indigo-600 font-bold mt-1 tabular-nums">KES {parseFloat(rule.price).toLocaleString()}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-indigo-50 group-hover:bg-[#1a1c4b] group-hover:text-white text-indigo-600 flex items-center justify-center font-black transition-colors">
                        +
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cart & Checkout Form (Right Sidebar) */}
          <div className="w-full">
            <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 sticky top-28">
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                <Icon.ShoppingBag className="w-4 h-4 text-[#1a1c4b]" />
                Your Pickup Bag ({cart.reduce((sum, i) => sum + i.quantity, 0)})
              </h2>
              
              <div className="space-y-2 max-h-56 overflow-y-auto mb-6 pr-1">
                {cart.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8 font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">Your bag is currently empty.</p>
                ) : (
                  cart.map(item => (
                    <div key={item.unique_id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{item.item_name} <span className="text-indigo-600 font-black tabular-nums">x{item.quantity}</span></p>
                        <p className="text-[11px] text-slate-400 tabular-nums">KES {(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                      <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-600 p-1">
                        <Icon.X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Est. Total</span>
                  <span className="text-xl font-black text-[#1a1c4b] tabular-nums">KES {subtotal.toLocaleString()}</span>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Preferred Pickup Time</label>
                  <input 
                    type="datetime-local" 
                    required 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]"
                    value={pickupTime}
                    onChange={e => setPickupTime(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Pickup Address / Room</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Room 302 or Home Address"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting || cart.length === 0} 
                  className="w-full bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black py-4 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-yellow-400/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
                >
                  {submitting && <Icon.Spinner className="w-4 h-4" />}
                  {submitting ? 'Submitting Order...' : 'Request Pickup Now'}
                </button>
              </form>
            </div>
          </div>

        </div>
      </main>

      {/* =========================================
          4. FOOTER
      ========================================= */}
      <footer className="bg-[#1a1c4b] text-white pt-16 pb-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b border-white/10">
          <div>
            <h3 className="text-xl font-black mb-4">FreshMark<span className="text-[#ffd500]">.</span></h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Professional dry cleaning and laundry services delivered with unmatched convenience across Kitengela and surrounding regions.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#ffd500] mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-xs font-medium text-slate-300">
              <li><Link href="/" className="hover:text-white transition-colors">Home Page</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Our Services</Link></li>
              <li><Link href="/track" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#ffd500] mb-4">Contact Info</h4>
            <p className="text-slate-300 text-xs mb-2">Kitengela Town, Kajiado, Kenya</p>
            <p className="text-slate-300 text-xs mb-2">{settings.contact_phone || '+254 700 000 000'}</p>
            <p className="text-slate-300 text-xs">{settings.contact_email || 'info@freshmark.co.ke'}</p>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#ffd500] mb-4">Client Hub</h4>
            <p className="text-slate-400 text-xs mb-4">Manage your profile, active laundry bags, and loyalty credits securely.</p>
            <Link href="/customer/dashboard" className="inline-block bg-[#ffd500] hover:bg-[#e6c000] text-[#1a1c4b] font-bold px-5 py-2.5 rounded-full text-xs transition-all shadow-md">
              Go to Dashboard
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} FreshMark Dry Cleaners. All rights reserved.</p>
          <div className="flex gap-6 mt-4 sm:mt-0">
            <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </footer>

    </div>
  );
}