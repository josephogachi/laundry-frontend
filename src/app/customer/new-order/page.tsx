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

// --- Uniform Line-Icon Set ---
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

  // Order Details
  const [pickupTime, setPickupTime] = useState('');
  const [address, setAddress] = useState('');

  // Review Modal States
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('customer_token') || localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const fetchServices = async () => {
      try {
        const response = await api.get('/services');
        setServices(response.data);
      } catch (err) {
        console.error('Failed to load services', err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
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
      const response = await api.post('/customer/orders', {
        collection_time: pickupTime,
        delivery_address: address,
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id,
          quantity: item.quantity,
          price: item.price
        }))
      });
      
      // Open review modal with the newly created order
      setCompletedOrder(response.data.order);
      setCart([]);
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.message || 'Failed to submit order'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/customer/reviews', {
        order_id: completedOrder?.id,
        rating,
        comment,
      });
      router.push('/customer/dashboard');
    } catch (err) {
      alert('Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm text-slate-500">Loading services...</span>
        </div>
      </div>
    );
  }

  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 pb-16 font-sans text-slate-900 dark:text-slate-100 relative">
      
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10 px-4 sm:px-6 py-4 flex items-center gap-3 shadow-sm">
        <button type="button" onClick={() => router.back()} className="text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-700 p-2 rounded-sm transition-colors">
          <Icon.ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-base font-semibold text-slate-900 dark:text-white">Request Pickup</h1>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-6">
        
        {/* Service Menu */}
        <div className="flex-1 space-y-4">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select Items</h2>
          {services.map(service => (
            <div key={service.id} className="bg-white dark:bg-slate-800 p-5 rounded-md shadow-sm border border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">{service.name}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {service.pricing_rules?.map(rule => (
                  <button 
                    type="button"
                    key={rule.id} 
                    onClick={() => addToCart(rule)} 
                    className="p-3 text-left border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-slate-900/40 rounded-sm transition-all group shadow-sm"
                  >
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{rule.item_name}</p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">KES {parseFloat(rule.price).toLocaleString()}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Cart & Checkout Form */}
        <div className="w-full md:w-80 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 sticky top-20">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Icon.ShoppingBag className="w-4 h-4 text-slate-400" />
              Your Bag
            </h2>
            
            <div className="space-y-2 max-h-48 overflow-y-auto mb-4 pr-1 custom-scrollbar">
              {cart.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Your bag is empty.</p>
              ) : (
                cart.map(item => (
                  <div key={item.unique_id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-sm border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">{item.item_name} <span className="text-indigo-600 dark:text-indigo-400 tabular-nums">x{item.quantity}</span></p>
                      <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">KES {(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                    <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-600 p-1">
                      <Icon.X className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSubmitOrder} className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-end mb-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Est. Total</span>
                <span className="text-base font-semibold text-slate-900 dark:text-white tabular-nums">KES {subtotal.toLocaleString()}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Preferred Pickup Time</label>
                <input 
                  type="datetime-local" 
                  required 
                  className={inputClass}
                  value={pickupTime}
                  onChange={e => setPickupTime(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Pickup Address / Room</label>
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
                disabled={submitting || cart.length === 0} 
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-sm transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting && <Icon.Spinner className="w-4 h-4" />}
                {submitting ? 'Submitting...' : 'Request Pickup'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ================= REVIEW POPUP MODAL ================= */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-md shadow-xl w-full max-w-md space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Order Placed Successfully!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Order #{completedOrder.order_number} has been registered. How was your experience setting this up?</p>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Star Rating</label>
                <select 
                  value={rating} 
                  onChange={e => setRating(Number(e.target.value))} 
                  className={inputClass}
                >
                  <option value={5}>★★★★★ (5 Stars - Excellent)</option>
                  <option value={4}>★★★★☆ (4 Stars - Good)</option>
                  <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                  <option value={2}>★★☆☆☆ (2 Stars - Poor)</option>
                  <option value={1}>★☆☆☆☆ (1 Star - Terrible)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Review Comment (Optional)</label>
                <textarea 
                  value={comment} 
                  onChange={e => setComment(e.target.value)} 
                  rows={3} 
                  className={inputClass} 
                  placeholder="Share details about your experience..."
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => router.push('/customer/dashboard')} 
                  className="flex-1 py-2.5 border border-slate-300 dark:border-slate-600 rounded-sm text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Skip
                </button>
                <button 
                  type="submit" 
                  disabled={submittingReview} 
                  className="flex-1 py-2.5 bg-slate-900 dark:bg-indigo-600 text-white rounded-sm text-sm font-semibold hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2"
                >
                  {submittingReview && <Icon.Spinner className="w-4 h-4" />}
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}