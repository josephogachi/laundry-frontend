'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

// Updated interface to match your Laravel controller's exact JSON response
interface DashboardData {
  metrics: {
    active_orders: number;
    pending_orders: number;
    ready_orders: number;
    today_revenue: number;
    month_revenue: number;
    total_revenue: number;
    total_expenses: number;
    month_expenses: number;
    net_profit: number;
    month_profit: number;
    total_customers: number;
    new_customers_this_month: number;
  };
  top_items: Array<{ item_name: string; total_quantity: string | number }>;
  orders_by_status: Record<string, number>;
  recent_orders: {
    id: number;
    order_number?: string;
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
  
  // Table Action States
  const [selectedOrders, setSelectedOrders] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/dashboard');
      setData(response.data);
    } catch (err) {
      console.error('Failed to fetch dashboard', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // --- TABLE ACTIONS ---
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked && data?.recent_orders) {
      setSelectedOrders(data.recent_orders.map(order => order.id));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOne = (id: number) => {
    if (selectedOrders.includes(id)) {
      setSelectedOrders(selectedOrders.filter(orderId => orderId !== id));
    } else {
      setSelectedOrders([...selectedOrders, id]);
    }
  };

  const handleDeleteSingle = async (id: number) => {
    if (!confirm('Are you sure you want to delete this order? This action cannot be undone.')) return;
    
    setIsProcessing(true);
    try {
      await api.delete(`/admin/orders/${id}`);
      fetchDashboard(); // Refresh data
    } catch (err) {
      alert('Failed to delete order.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedOrders.length} selected orders?`)) return;

    setIsProcessing(true);
    try {
      await api.post('/admin/orders/bulk-delete', { ids: selectedOrders });
      setSelectedOrders([]);
      fetchDashboard();
    } catch (err) {
      alert('Failed to delete selected orders. Ensure your backend has a bulk-delete endpoint.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return <div className="py-10 text-slate-500 dark:text-slate-400 animate-pulse font-bold flex items-center gap-3"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div> Loading overview...</div>;
  if (!data) return <div className="py-10 text-red-500 font-bold">Failed to load dashboard data.</div>;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-amber-500/20';
      case 'washing': 
      case 'processing': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
      case 'ready_for_pickup':
      case 'ready_for_delivery':
      case 'ready': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20';
      case 'delivered': 
      case 'completed': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full flex flex-col gap-8 font-sans pb-12">
      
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
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-2">
              Month: KES {Number(data.metrics.month_revenue || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* This Month's Profit / Expenses */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Month Net Profit</p>
            <p className={`text-3xl font-black mt-2 tabular-nums ${data.metrics.month_profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              KES {Number(data.metrics.month_profit || 0).toLocaleString()}
            </p>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2">
              Expenses: <span className="text-red-500">KES {Number(data.metrics.month_expenses || 0).toLocaleString()}</span>
            </p>
          </div>
        </div>

        {/* Active Orders */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Orders</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {data.metrics.active_orders || 0}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2">Currently processing in system</p>
        </div>

        {/* Ready for Pickup */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Ready for Pickup</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            {data.metrics.ready_orders || (data.orders_by_status?.['ready_for_pickup'] || 0)}
          </p>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold mt-2 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
            Awaiting customer collection
          </p>
        </div>
      </div>

      {/* Middle Analytics Section (Top Items & Customer CRM) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Items Progress Bars */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-5">Top Ordered Services</h3>
          <div className="space-y-4">
            {data.top_items && data.top_items.length > 0 ? data.top_items.map((item, index) => {
              const maxQty = Number(data.top_items[0].total_quantity);
              const pct = (Number(item.total_quantity) / maxQty) * 100;
              return (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">{item.item_name}</span>
                    <span className="font-black text-indigo-600 dark:text-indigo-400">{item.total_quantity} Qty</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700/50 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              )
            }) : <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">No items ordered yet.</p>}
          </div>
        </div>

        {/* CRM Quick Stats */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-4">Customer Base</h3>
            <div className="flex items-end gap-3 mb-6">
              <span className="text-5xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
                {Number(data.metrics.total_customers || 0).toLocaleString()}
              </span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">
                +{data.metrics.new_customers_this_month || 0} this month
              </span>
            </div>
          </div>
          <div className="pt-5 border-t border-slate-100 dark:border-slate-700/50">
            <Link href="/admin/customers" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center justify-between w-full transition-colors">
              View CRM Database
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Activity Table With Bulk Actions */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        
        {/* Table Header & Actions Toolbar */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Recent Orders</h3>
          
          <div className="flex items-center gap-4">
            {/* Bulk Delete Button - Only visible when items are selected */}
            {selectedOrders.length > 0 && (
              <button 
                onClick={handleBulkDelete}
                disabled={isProcessing}
                className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                Delete Selected ({selectedOrders.length})
              </button>
            )}
            <Link href="/admin/operations" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">
              View All &rarr;
            </Link>
          </div>
        </div>
        
        {data.recent_orders && data.recent_orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-6 py-4 w-12 text-center">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 cursor-pointer"
                      onChange={handleSelectAll}
                      checked={data.recent_orders.length > 0 && selectedOrders.length === data.recent_orders.length}
                    />
                  </th>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Branch</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold text-right">Amount</th>
                  <th className="px-6 py-4 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {data.recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 cursor-pointer"
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => handleSelectOne(order.id)}
                      />
                    </td>
                    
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
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-900 dark:text-white font-bold tabular-nums">
                      KES {Number(order.total_amount).toLocaleString()}
                    </td>
                    
                    <td className="px-6 py-4 flex items-center justify-center gap-3">
                      <Link 
                        href={`/admin/operations?search=${order.order_number}`}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
                        title="View Order"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      </Link>
                      
                      <button 
                        onClick={() => handleDeleteSingle(order.id)}
                        disabled={isProcessing}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete Order"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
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