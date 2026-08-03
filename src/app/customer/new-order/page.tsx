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

export default function NewOnlineOrderPage() {
  const router = useRouter();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Order Details
  const [pickupTime, setPickupTime] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    // Ensure token is attached
    const token = localStorage.getItem('customer_token');
    if (!token) {
      router.push('/customer/login');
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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-4"></div>
          <p className="text-slate-500 font-medium">Loading services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-24">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10 px-4 py-4 flex items-center gap-4">
        <button type="button" onClick={() => router.back()} className="text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-700 p-2 rounded-full">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <h1 className="text-lg font-black text-slate-900 dark:text-white">Request Pickup</h1>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col md:flex-row gap-6">
        
        {/* Service Menu */}
        <div className="flex-1 space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Select Items</h2>
          {services.map(service => (
            <div key={service.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">{service.name}</h3>
              <div className="grid grid-cols-2 gap-2">
                {service.pricing_rules?.map(rule => (
                  <button 
                    type="button"
                    key={rule.id} 
                    onClick={() => addToCart(rule)} 
                    className="p-3 text-left border border-slate-200 dark:border-slate-600 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors group"
                  >
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600">{rule.item_name}</p>
                    <p className="text-xs text-slate-500 mt-1">KES {parseFloat(rule.price).toLocaleString()}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Cart & Checkout Form */}
        <div className="w-full md:w-80 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 sticky top-20">
            <h2 className="font-black text-slate-900 dark:text-white mb-4">Your Bag</h2>
            
            <div className="space-y-3 max-h-48 overflow-y-auto mb-4 pr-1">
              {cart.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">Your bag is empty.</p>
              ) : (
                cart.map(item => (
                  <div key={item.unique_id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{item.item_name} <span className="text-indigo-600">x{item.quantity}</span></p>
                      <p className="text-[10px] text-slate-500">KES {(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                    <button type="button" onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSubmitOrder} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-slate-500">Est. Total</span>
                <span className="text-xl font-black text-indigo-600">KES {subtotal.toLocaleString()}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Preferred Pickup Time</label>
                <input 
                  type="datetime-local" 
                  required 
                  className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={pickupTime}
                  onChange={e => setPickupTime(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">Pickup Address / Room</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Room 302 or Home Address"
                  className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting || cart.length === 0} 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Request Pickup'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}