'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface PricingRule {
  id: number;
  item_name: string;
  pricing_model: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  pricing_rules: PricingRule[];
}

interface CartItem {
  unique_id: string; // Used to track items in the cart
  rule_id: number;
  service_name: string;
  item_name: string;
  price: number;
  quantity: number;
}

export default function POSPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get('/admin/services');
        setServices(response.data);
      } catch (err) {
        console.error('Failed to load services', err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const addToCart = (service: ServiceType, rule: PricingRule) => {
    const existingItemIndex = cart.findIndex(item => item.rule_id === rule.id);
    
    if (existingItemIndex >= 0) {
      const updatedCart = [...cart];
      updatedCart[existingItemIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, {
        unique_id: Math.random().toString(36).substring(2, 11),
        rule_id: rule.id,
        service_name: service.name,
        item_name: rule.item_name,
        price: parseFloat(rule.price),
        quantity: 1
      }]);
    }
  };

  const removeFromCart = (unique_id: string) => {
    setCart(cart.filter(item => item.unique_id !== unique_id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return alert('Cart is empty!');
    
    setSubmitting(true);
    try {
      await api.post('/staff/pos/orders', {
        customer_name: customerName,
        customer_phone: customerPhone,
        payment_status: 'unpaid', // Required by your Laravel validation
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id, // Renamed to match your controller
          quantity: item.quantity,
        })),
        // Note: We don't need to send the price, because your backend securely calculates it!
      });
      
      alert('Order created successfully!');
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
    } catch (err: any) {
      console.error(err);
      
      // Better error handling to show Laravel validation messages
      const errorMsg = err.response?.data?.message || 'Failed to create order.';
      alert(`Error: ${errorMsg}`);
    } finally {
      setSubmitting(false);
    }
  };
  
  if (loading) return <div className="py-10 text-slate-500 animate-pulse">Loading POS interface...</div>;

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      
      {/* Left Panel: Service Selection Menu */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Service Menu</h2>
        </div>
        
        <div className="p-4 overflow-y-auto flex-1 space-y-8">
          {services.map(service => (
            <div key={service.id}>
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">{service.name}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {service.pricing_rules?.map(rule => (
                  <button
                    key={rule.id}
                    onClick={() => addToCart(service, rule)}
                    className="p-3 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-indigo-500 dark:hover:border-indigo-500 hover:ring-1 hover:ring-indigo-500 transition-all active:scale-95 group"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">{rule.item_name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">KES {parseFloat(rule.price).toLocaleString()}</p>
                  </button>
                ))}
                {(!service.pricing_rules || service.pricing_rules.length === 0) && (
                  <p className="text-xs text-slate-400 italic col-span-full">No items added to this service yet.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel: The Ticket / Cart */}
      <div className="w-full lg:w-96 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Current Ticket</h2>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center text-slate-400 mt-10 text-sm">Select items from the menu to build an order.</div>
          ) : (
            cart.map(item => (
              <div key={item.unique_id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.item_name} <span className="text-indigo-600 dark:text-indigo-400">x{item.quantity}</span></p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.service_name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-bold tabular-nums dark:text-white">{(item.price * item.quantity).toLocaleString()}</p>
                  <button onClick={() => removeFromCart(item.unique_id)} className="text-slate-400 hover:text-red-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Form */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <form onSubmit={handleSubmitOrder} className="space-y-4">
            <div className="flex justify-between items-end mb-4">
              <span className="text-sm font-bold text-slate-500 uppercase">Total</span>
              <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">KES {totalAmount.toLocaleString()}</span>
            </div>
            
            <div>
              <input type="text" required placeholder="Customer Name" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white" value={customerName} onChange={e => setCustomerName(e.target.value)} />
            </div>
            <div>
              <input type="tel" required placeholder="Phone Number (e.g., 0712345678)" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
            </div>
            
            <button type="submit" disabled={submitting || cart.length === 0} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-slate-300 disabled:dark:bg-slate-700 shadow-sm">
              {submitting ? 'Creating Order...' : 'Submit Order'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}