'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Barcode from 'react-barcode';

interface OrderItem {
  quantity: number;
  subtotal: string;
  pricing_rule: {
    item_name: string;
    service_type: {
      name: string;
    };
  };
}

interface Order {
  id: number;
  order_number: string;
  tracking_barcode: string;
  status: string;
  payment_status: string;
  total_amount: string;
  created_at: string;
  items: OrderItem[];
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('customer_token');
    if (!token) {
      router.push('/customer/login');
      return;
    }

    // Set token for this and all future requests
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const fetchDashboardData = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          api.get('/customer/me'),
          api.get('/customer/orders')
        ]);
        setCustomer(profileRes.data);
        setOrders(ordersRes.data);
      } catch (err) {
        console.error('Failed to load portal data', err);
        // If unauthorized, token might be expired
        localStorage.removeItem('customer_token');
        router.push('/customer/login');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('customer_token');
    localStorage.removeItem('customer_user');
    router.push('/customer/login');
  };

  const copyReferral = () => {
    if (customer?.referral_code) {
      navigator.clipboard.writeText(customer.referral_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Helper to visually map out the progress of an order
  const getProgressStep = (status: string) => {
    const steps = ['received', 'washing', 'drying', 'ironing', 'ready', 'delivered'];
    const current = steps.indexOf(status.toLowerCase());
    return current >= 0 ? current : 0;
  };

  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const pastOrders = orders.filter(o => o.status === 'delivered' || o.status === 'cancelled');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-4"></div>
          <p className="text-slate-500 font-medium">Loading your portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-12">
      
      {/* Header with Request Pickup Button */}
      <header className="bg-indigo-600 pt-12 pb-24 px-6 text-white rounded-b-[40px] shadow-lg shadow-indigo-500/20">
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-indigo-200 font-medium uppercase tracking-wider text-xs mb-1">Welcome back,</p>
              <h1 className="text-2xl sm:text-3xl font-black">{customer?.name}</h1>
            </div>
            <button 
              type="button"
              onClick={handleLogout}
              className="p-2 bg-indigo-500 hover:bg-indigo-700 rounded-xl transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </div>
          
          {/* New Order Button */}
          <button 
            type="button"
            onClick={() => router.push('/customer/new-order')}
            className="w-full sm:w-auto bg-white text-indigo-600 font-black py-3.5 px-6 rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
            Request a Laundry Pickup
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 -mt-16 space-y-6">
        
        {/* Loyalty & Referral Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase">Loyalty Balance</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">KES {Number(customer?.loyalty_balance || 0).toLocaleString()}</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase">Refer a Friend</p>
            <div className="flex items-center justify-between mt-1 cursor-pointer" onClick={copyReferral}>
              <p className="text-xl font-black text-slate-900 dark:text-white tracking-widest">{customer?.referral_code}</p>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                {copied ? 'Copied!' : 'Copy'}
              </span>
            </div>
          </div>
        </div>

        {/* Active Orders */}
        <h2 className="text-lg font-black text-slate-900 dark:text-white pt-4">Active Orders</h2>
        
        {activeOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="w-16 h-16 mx-auto bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
            </div>
            <p className="font-bold text-slate-900 dark:text-white">No active orders</p>
            <p className="text-sm text-slate-500 mt-1">When you drop off laundry, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map(order => (
              <div key={order.id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-5 border-b border-slate-50 dark:border-slate-700 flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">{order.order_number}</span>
                    <p className="font-bold text-slate-900 dark:text-white mt-1">
                      {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider">
                      {order.status}
                    </span>
                    <p className="font-black text-slate-900 dark:text-white mt-2">KES {Number(order.total_amount).toLocaleString()}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="p-5 bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex justify-between mb-2">
                    {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                      let stepIndex = idx;
                      if (step === 'Ready') stepIndex = 4;
                      
                      const isActive = getProgressStep(order.status) >= stepIndex;
                      return (
                        <div key={step} className="flex flex-col items-center">
                          <div className={`w-4 h-4 rounded-full mb-1 ${isActive ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-600'}`}></div>
                          <span className={`text-[10px] font-bold uppercase ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="relative h-1 bg-slate-200 dark:bg-slate-700 rounded-full mt-[-26px] mb-6 mx-2 z-0">
                    <div 
                      className="absolute top-0 left-0 h-full bg-indigo-600 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Math.min(100, (getProgressStep(order.status) / 4) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>

                {/* Digital Pickup Barcode */}
                {order.status === 'ready' && (
                  <div className="p-5 border-t border-dashed border-slate-200 dark:border-slate-700 bg-emerald-50 dark:bg-emerald-900/10 flex flex-col items-center justify-center">
                    <p className="text-xs font-bold text-emerald-600 uppercase mb-2">Scan at Front Desk</p>
                    <div className="bg-white p-2 rounded-lg scale-90 sm:scale-100">
                      <Barcode value={order.tracking_barcode} width={1.8} height={50} fontSize={14} displayValue={true} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Past Orders */}
        {pastOrders.length > 0 && (
          <div className="pt-6">
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">Past Orders</h2>
            <div className="space-y-3">
              {pastOrders.map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center opacity-75 hover:opacity-100 transition-opacity">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{order.order_number}</p>
                    <p className="text-xs text-slate-500">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-white text-sm">KES {Number(order.total_amount).toLocaleString()}</p>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}