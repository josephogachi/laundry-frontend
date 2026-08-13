'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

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

  // Modal States
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any>(null);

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
      alert('Failed to delete selected orders.');
    } finally {
      setIsProcessing(false);
    }
  };

  // --- MODAL ACTION ---
  const handleViewOrder = async (id: number) => {
    try {
      // Assuming you have the standard show method in your OrderController
      const res = await api.get(`/admin/orders/${id}`);
      setSelectedOrderDetails(res.data);
      setIsViewModalOpen(true);
    } catch (err) {
      alert('Failed to load order details');
    }
  };

  if (loading) return <div className="py-12 flex justify-center items-center text-slate-500 font-bold gap-3"><div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div> Loading dashboard...</div>;
  if (!data) return <div className="py-10 text-center text-red-500 font-bold">Failed to load dashboard data.</div>;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
      case 'washing': 
      case 'processing': return 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400';
      case 'ready_for_pickup':
      case 'ready_for_delivery':
      case 'ready': return 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400';
      case 'delivered': 
      case 'completed': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400';
      default: return 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full flex flex-col gap-8 font-sans pb-12 bg-[#FAFBFF] dark:bg-slate-900 min-h-screen">
      
      {/* Welcome Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-[#1a1c4b] dark:text-white tracking-tight">Dashboard</h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Here is what is happening at the shop today.</p>
        </div>
      </div>

      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Today's Revenue */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
          <div className="w-14 h-14 rounded-full bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500 flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div>
            <p className="text-2xl font-black text-[#1a1c4b] dark:text-white leading-tight tracking-tight tabular-nums">
              KES {Number(data.metrics.today_revenue || 0).toLocaleString()}
            </p>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider flex items-center gap-1.5">
              Today's Revenue
              <span className="text-emerald-500 flex items-center text-[10px]">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
              </span>
            </p>
          </div>
        </div>

        {/* Month Net Profit */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
          <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500 flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
          </div>
          <div>
            <p className="text-2xl font-black text-[#1a1c4b] dark:text-white leading-tight tracking-tight tabular-nums">
              KES {Number(data.metrics.month_profit || 0).toLocaleString()}
            </p>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Month Net Profit</p>
          </div>
        </div>

        {/* Active Orders */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
          <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-500 flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
          </div>
          <div>
            <p className="text-2xl font-black text-[#1a1c4b] dark:text-white leading-tight tracking-tight tabular-nums">
              {data.metrics.active_orders || 0}
            </p>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Active Orders</p>
          </div>
        </div>

        {/* Ready for Pickup */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
          <div className="w-14 h-14 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500 flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div>
            <p className="text-2xl font-black text-[#1a1c4b] dark:text-white leading-tight tracking-tight tabular-nums">
              {data.metrics.ready_orders || (data.orders_by_status?.['ready_for_pickup'] || 0)}
            </p>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Ready for Pickup</p>
          </div>
        </div>

      </div>

      {/* Middle Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Ordered Services */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none">
          <h3 className="text-base font-black text-[#1a1c4b] dark:text-white mb-6">Top Ordered Services</h3>
          <div className="space-y-5">
            {data.top_items && data.top_items.length > 0 ? data.top_items.map((item, index) => {
              const maxQty = Number(data.top_items[0].total_quantity);
              const pct = (Number(item.total_quantity) / maxQty) * 100;
              return (
                <div key={index} className="group">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-bold text-slate-700 dark:text-slate-200">{item.item_name}</span>
                    <span className="font-black text-indigo-600 dark:text-indigo-400">{item.total_quantity} Qty</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700/50 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-blue-400 h-full rounded-full transition-all duration-1000 ease-out" 
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              )
            }) : <p className="text-sm text-slate-500 font-medium">No items ordered yet.</p>}
          </div>
        </div>

        {/* CRM Quick Stats */}
        <div className="bg-gradient-to-br from-indigo-600 to-[#2A2D7C] p-8 rounded-[1.5rem] shadow-xl shadow-indigo-500/20 text-white relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-5 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-indigo-400 opacity-10 rounded-full blur-xl"></div>
          
          <div className="relative z-10">
            <h3 className="text-indigo-100 text-xs font-bold uppercase tracking-wider mb-2">Customer Base</h3>
            <div className="flex flex-col mt-2">
              <span className="text-5xl font-black text-white tabular-nums tracking-tight">
                {Number(data.metrics.total_customers || 0).toLocaleString()}
              </span>
              <span className="text-sm font-semibold text-emerald-300 mt-2 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                {data.metrics.new_customers_this_month || 0} New this month
              </span>
            </div>
          </div>
          
          <div className="relative z-10 pt-6 mt-6 border-t border-white/10">
            <Link href="/admin/customers" className="text-sm font-bold text-white hover:text-indigo-200 flex items-center justify-between w-full transition-colors group">
              View CRM Database
              <span className="bg-white/20 group-hover:bg-white/30 p-1.5 rounded-full transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
              </span>
            </Link>
          </div>
        </div>

      </div>

      {/* Recent Activity Table */}
      <div className="bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none overflow-hidden p-2 sm:p-4">
        
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-50 dark:border-slate-700/50">
          <h3 className="text-lg font-black text-[#1a1c4b] dark:text-white tracking-tight">Recent Trading Activities</h3>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex bg-slate-50 dark:bg-slate-900/50 p-1 rounded-full border border-slate-100 dark:border-slate-700">
              <span className="px-4 py-1.5 rounded-full text-slate-500 dark:text-slate-400 text-xs font-bold cursor-pointer hover:text-slate-900 transition-colors">Monthly</span>
              <span className="px-4 py-1.5 rounded-full text-slate-500 dark:text-slate-400 text-xs font-bold cursor-pointer hover:text-slate-900 transition-colors">Weekly</span>
              <span className="px-4 py-1.5 rounded-full bg-[#1a1c4b] dark:bg-indigo-600 text-white shadow-sm text-xs font-bold cursor-pointer transition-colors">Today</span>
            </div>

            {selectedOrders.length > 0 && (
              <button 
                onClick={handleBulkDelete}
                disabled={isProcessing}
                className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 px-4 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-2 border border-red-100 dark:border-red-500/20"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                Delete ({selectedOrders.length})
              </button>
            )}
          </div>
        </div>
        
        {data.recent_orders && data.recent_orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100 dark:border-slate-700/50">
                <tr>
                  <th className="px-6 py-5 w-12 text-center">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      onChange={handleSelectAll}
                      checked={data.recent_orders.length > 0 && selectedOrders.length === data.recent_orders.length}
                    />
                  </th>
                  <th className="px-6 py-5">Order ID</th>
                  <th className="px-6 py-5">Customer</th>
                  <th className="px-6 py-5">Date</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-right">Amount</th>
                  <th className="px-6 py-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/30">
                {data.recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/20 transition-colors">
                    
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => handleSelectOne(order.id)}
                      />
                    </td>
                    
                    <td className="px-6 py-4">
                      <span className="font-bold text-[#1a1c4b] dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/10 px-3 py-1.5 rounded-lg">
                        {order.order_number || `#ORD-${order.id}`}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                          {(order.customer?.name || 'W')[0]}
                        </div>
                        <span className="font-bold text-slate-800 dark:text-white">
                          {order.customer?.name || 'Walk-in Customer'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-900 dark:text-white font-black tabular-nums">
                      +KES {Number(order.total_amount).toLocaleString()}
                    </td>
                    
                    <td className="px-6 py-4 flex items-center justify-center gap-2">
                      {/* FIX: Changed Link to button that opens the modal */}
                      <button 
                        onClick={() => handleViewOrder(order.id)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-full transition-colors"
                        title="View Order Details"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      </button>
                      
                      <button 
                        onClick={() => handleDeleteSingle(order.id)}
                        disabled={isProcessing}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full transition-colors disabled:opacity-50"
                        title="Delete Order"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-500 mb-4">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-bold">No orders have been placed yet.</p>
          </div>
        )}
      </div>

      {/* ================= ORDER DETAILS MODAL ================= */}
      {isViewModalOpen && selectedOrderDetails && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-2xl w-full rounded-[1.5rem] shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h2 className="text-xl font-black text-[#1a1c4b] dark:text-white tracking-tight flex items-center gap-3">
                  {selectedOrderDetails.order_number}
                  <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider ${getStatusColor(selectedOrderDetails.status)}`}>
                    {selectedOrderDetails.status.replace(/_/g, ' ')}
                  </span>
                </h2>
                <p className="text-xs font-bold text-slate-500 mt-1">{formatDate(selectedOrderDetails.created_at)}</p>
              </div>
              <button 
                onClick={() => setIsViewModalOpen(false)} 
                className="text-slate-400 hover:text-red-500 bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-600 rounded-full p-2 transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Customer Info Card */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black text-lg uppercase">
                    {(selectedOrderDetails.customer?.name || 'W')[0]}
                 </div>
                 <div>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-0.5">Customer</p>
                    <p className="text-base font-black text-slate-900 dark:text-white">{selectedOrderDetails.customer?.name || 'Walk-in Customer'}</p>
                    <p className="text-xs text-slate-500 font-medium">{selectedOrderDetails.customer?.phone || 'No phone provided'}</p>
                 </div>
              </div>

              {/* Items List */}
              <div>
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Order Items</h3>
                <div className="space-y-3">
                  {selectedOrderDetails.items && selectedOrderDetails.items.length > 0 ? (
                    selectedOrderDetails.items.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700/50 pb-3 last:border-0">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                            {item.pricing_rule?.item_name || 'Service Item'}
                          </p>
                          <p className="text-xs font-medium text-slate-500">
                            {item.quantity} x KES {Number(item.unit_price).toLocaleString()}
                          </p>
                        </div>
                        <p className="font-black text-slate-900 dark:text-white">
                          KES {Number(item.subtotal).toLocaleString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic">No items found.</p>
                  )}
                </div>
              </div>

              {/* Financial Summary */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-xl border border-slate-100 dark:border-slate-700 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-500">Subtotal</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">KES {(Number(selectedOrderDetails.total_amount) + Number(selectedOrderDetails.discount)).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-500">Discount applied</span>
                  <span className="font-bold text-emerald-600">- KES {Number(selectedOrderDetails.discount || 0).toLocaleString()}</span>
                </div>
                <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between">
                  <span className="text-base font-black text-[#1a1c4b] dark:text-white uppercase">Total Paid</span>
                  <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">KES {Number(selectedOrderDetails.total_amount).toLocaleString()}</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}