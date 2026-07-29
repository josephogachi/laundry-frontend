'use client';

import { useEffect, useState } from 'react';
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
  rule_id: number;
  item_name: string;
  price: number;
  quantity: number;
}

export default function NewOrderPage() {
  const router = useRouter();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) {
      router.push('/login');
      return;
    }

    const fetchServices = async () => {
      try {
        const response = await api.get('/services');
        setServices(response.data);
      } catch (err) {
        console.error('Failed to fetch services', err);
        setError('Could not load services. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [router]);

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

  const handleSubmitOrder = async () => {
    if (cart.length === 0) return;
    
    setSubmitting(true);
    setError('');

    try {
      await api.post('/customer/orders', {
        items: cart.map(item => ({
          pricing_rule_id: item.rule_id,
          quantity: item.quantity
        })),
        total_amount: totalAmount
      });

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <nav className="bg-white shadow-sm px-6 py-4 sticky top-0 z-50 flex items-center gap-4">
        <Link href="/dashboard" className="text-gray-500 hover:text-blue-600 font-medium">
           Back
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Create New Order</h1>
      </nav>

      <main className="max-w-4xl mx-auto py-8 px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left side: Service Selection */}
        <div className="md:col-span-2 space-y-8">
          {error && (
            <div className="bg-red-50 text-red-500 p-4 rounded-lg text-sm border border-red-100">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading services...</div>
          ) : (
            services.map(service => (
              <div key={service.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">{service.name}</h2>
                
                <div className="space-y-4 divide-y divide-gray-50">
                  {service.pricing_rules?.map(rule => (
                    <div key={rule.id} className="pt-4 flex justify-between items-center first:pt-0 first:border-0">
                      <div>
                        <p className="font-medium text-gray-900">{rule.item_name}</p>
                        <p className="text-sm text-gray-500">KES {parseFloat(rule.price).toFixed(2)}</p>
                      </div>
                      
                      <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1 border border-gray-200">
                        <button 
                          onClick={() => updateQuantity(rule, -1)}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-white shadow-sm text-gray-600 hover:text-blue-600 hover:border-blue-200 border border-transparent transition-all"
                        >
                          -
                        </button>
                        <span className="w-4 text-center font-semibold text-gray-900">
                          {getQuantity(rule.id)}
                        </span>
                        <button 
                          onClick={() => updateQuantity(rule, 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-md bg-white shadow-sm text-gray-600 hover:text-blue-600 hover:border-blue-200 border border-transparent transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                  {(!service.pricing_rules || service.pricing_rules.length === 0) && (
                    <p className="text-sm text-gray-400 italic pt-2">No items configured for this service yet.</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right side: Order Summary */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
            
            {cart.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-6">Your cart is empty. Add items to continue.</p>
            ) : (
              <div className="space-y-4">
                <div className="divide-y divide-gray-50 max-h-60 overflow-y-auto pr-2">
                  {cart.map(item => (
                    <div key={item.rule_id} className="py-2 text-sm flex justify-between">
                      <span className="text-gray-600">{item.quantity}x {item.item_name}</span>
                      <span className="font-medium text-gray-900">KES {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4 flex justify-between items-center">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="text-xl font-black text-blue-600">KES {totalAmount.toFixed(2)}</span>
                </div>

                <button 
                  onClick={handleSubmitOrder}
                  disabled={submitting}
                  className="w-full mt-4 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 shadow-sm"
                >
                  {submitting ? 'Placing Order...' : 'Confirm Order'}
                </button>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}