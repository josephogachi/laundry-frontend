'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

// 1. Updated interface to match your Laravel controller's exact JSON response
interface DashboardData {
  metrics: {
    active_orders: number;
    today_revenue: number;
    month_revenue: number;
  };
  orders_by_status: Record<string, number>;
  recent_orders: {
    id: number;
    order_number?: string; // If you have an order number column
    total_amount: number;
    status: string;
    created_at: string;
    customer?: {
      name: string;
    };
    branch?: {
      name: string;
    };
  }[];
  branch_performance?: any[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setData(response.data);
      } catch (err) {
        console.error('Failed to fetch dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <div className="py-10 text-slate-500 dark:text-slate-400 animate-pulse">Loading overview...</div>;
  if (!data) return <div className="py-10 text-red-500">Failed to load dashboard data.</div>;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-amber-500/20';
      case 'washing': 
      case 'processing': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
      case 'ready': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20';
      case 'delivered': 
      case 'completed': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  // Helper to format dates from Laravel's timestamps
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full flex flex-col gap-8">
      
      {/* Welcome Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Overview</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Here is what is happening at the shop today.</p>
      </div>

      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Today's Revenue */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-emerald-50 dark:text-emerald-500/5 group-hover:scale-110 transition-transform duration-500">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.11-1.36-3.11-2.92v-.03c0-1.28 1.05-2.32 2.92-2.82l2.64-.7c1.37-.36 1.83-.81 1.83-1.46 0-.85-.8-1.33-1.88-1.33-1.12 0-2.02.48-2.12 1.39H8.48c.11-1.92 1.62-2.9 3.44-3.32V5h2.67v1.89c1.69.37 2.9 1.45 2.9 2.96v.03c0 1.28-1 2.27-2.95 2.76l-2.61.69c-1.4.37-1.86.86-1.86 1.54 0 .86.83 1.38 1.95 1.38 1.21 0 2.19-.53 2.33-1.49h2.52c-.17 1.9-1.68 2.94-3.46 3.33z"/></svg>
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Today's Revenue</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
              KES {Number(data.metrics.today_revenue || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* This Month's Revenue */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Month Revenue</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            KES {Number(data.metrics.month_revenue || 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2">Total gross this month</p>
        </div>

        {/* Active Orders */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Orders</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {data.metrics.active_orders || 0}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2">Currently in system</p>
        </div>

        {/* Ready for Pickup (Derived from orders_by_status map) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Ready for Pickup</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {data.orders_by_status?.['ready'] || 0}
          </p>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-2 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
            Awaiting customer collection
          </p>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Recent Orders</h3>
          <button className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">View All &rarr;</button>
        </div>
        
        {data.recent_orders && data.recent_orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Branch</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {data.recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {order.order_number || `#ORD-${order.id}`}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                      {order.customer?.name || 'Walk-in Customer'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {order.branch?.name || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-900 dark:text-white font-bold tabular-nums">
                      KES {Number(order.total_amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400">
            <svg className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            No orders have been placed yet.
          </div>
        )}
      </div>

    </div>
  );
}