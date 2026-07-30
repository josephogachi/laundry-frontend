'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface Order {
  id: number;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  customer: {
    name: string;
    phone: string;
  };
  items: {
    quantity: number;
    pricing_rule: {
      item_name: string;
    }
  }[];
}

export default function OrderTrackingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/staff/pos/orders');
      setOrders(response.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await api.put(`/staff/pos/orders/${orderId}/status`, { status: newStatus });
      
      // If marked as delivered, remove it from this active view
      if (newStatus === 'delivered' || newStatus === 'cancelled') {
        setOrders(orders.filter(o => o.id !== orderId));
      } else {
        // Otherwise, update the status in the UI
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      alert('Failed to update status.');
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="py-10 text-slate-500 animate-pulse">Loading active orders...</div>;

  const statuses = [
    { value: 'received', label: 'Received' },
    { value: 'washing', label: 'Washing' },
    { value: 'drying', label: 'Drying' },
    { value: 'ironing', label: 'Ironing' },
    { value: 'ready', label: 'Ready (Triggers WhatsApp)' },
    { value: 'delivered', label: 'Delivered (Triggers WhatsApp)' },
  ];

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Order Tracking</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage active orders and update their progress.</p>
        </div>
        <button onClick={fetchOrders} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          Refresh Board
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-xl">
            <p className="text-slate-500 dark:text-slate-400">No active orders currently processing.</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
              
              {/* Card Header */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{order.order_number}</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{order.customer?.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{order.customer?.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-5 flex-1 bg-slate-50/50 dark:bg-slate-900/50 space-y-2">
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Order Contents</p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{item.pricing_rule?.item_name || 'Service Item'}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-bold">x{item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Status Updater */}
              <div className="p-5 border-t border-slate-100 dark:border-slate-700">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Update Stage</label>
                <div className="relative">
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                    className={`w-full appearance-none bg-white dark:bg-slate-900 border ${updatingId === order.id ? 'border-indigo-500 ring-2 ring-indigo-500/20 opacity-70' : 'border-slate-200 dark:border-slate-600'} rounded-lg py-2.5 pl-4 pr-10 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer disabled:cursor-not-allowed`}
                  >
                    {statuses.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                    {updatingId === order.id ? (
                      <svg className="animate-spin w-4 h-4 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    )}
                  </div>
                </div>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
}