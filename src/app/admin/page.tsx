'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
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

/* ---------------------------------------------------------
   Small, uniform line-icon set (stroke-based, no fills)
   Kept as isolated components so every icon shares the same
   stroke weight / viewBox behaviour across the page.
--------------------------------------------------------- */
const Icon = {
  Cash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M6 9v.01M18 15v.01" strokeLinecap="round" />
    </svg>
  ),
  TrendUp: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 17l6-6 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 6h6v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Clipboard: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="6" y="4" width="12" height="17" rx="1.5" />
      <rect x="9" y="2.5" width="6" height="3" rx="1" />
      <path d="M9 11h6M9 15h6" strokeLinecap="round" />
    </svg>
  ),
  CheckCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.5l2.3 2.3L15.5 9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Users: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="9" cy="8" r="3" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" strokeLinecap="round" />
      <path d="M16 8.2c1.4.3 2.5 1.5 2.5 3s-1.1 2.7-2.5 3M20 20c0-2.6-1.6-4.7-3.8-5.6" strokeLinecap="round" />
    </svg>
  ),
  Eye: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 7h16M9.5 7V4.8c0-.4.4-.8.9-.8h3.2c.5 0 .9.4.9.8V7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 7l.8 12.2c0 .9.8 1.6 1.7 1.6h6c.9 0 1.7-.7 1.7-1.6L17.5 7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11v5M14 11v5" strokeLinecap="round" />
    </svg>
  ),
  ArrowRight: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 12h16M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Sun: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.4M12 19v2.4M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M2.5 12h2.4M19 12h2.4M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7" strokeLinecap="round" />
    </svg>
  ),
  Moon: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z" strokeLinejoin="round" />
    </svg>
  ),
  Sparkle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 3.5l1.6 4.3 4.4 1.6-4.4 1.6L12 15.3l-1.6-4.3-4.4-1.6 4.4-1.6L12 3.5z" strokeLinejoin="round" />
      <path d="M19 15.5l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9z" strokeLinejoin="round" />
    </svg>
  ),
  Package: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 8l8-4.2L20 8v8l-8 4.2L4 16V8z" strokeLinejoin="round" />
      <path d="M4 8l8 4 8-4M12 12v8.2" strokeLinejoin="round" />
    </svg>
  ),
};

export default function AdminOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>('there');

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

  // Resolve the logged-in user's name from local storage (falls back
  // gracefully if the app stores auth data differently).
  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        setUserName(parsed?.name || parsed?.first_name || parsed?.username || 'there');
      }
    } catch {
      /* no-op: keep default */
    }
  }, []);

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
      const res = await api.get(`/admin/orders/${id}`);
      setSelectedOrderDetails(res.data);
      setIsViewModalOpen(true);
    } catch (err) {
      alert('Failed to load order details');
    }
  };

  // --- GREETING + DAILY INSIGHT ---
  const timeOfDay = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 5) return { label: 'Working late', icon: 'moon' as const };
    if (hour < 12) return { label: 'Good morning', icon: 'sun' as const };
    if (hour < 17) return { label: 'Good afternoon', icon: 'sun' as const };
    return { label: 'Good evening', icon: 'moon' as const };
  }, []);

  const todayDate = useMemo(
    () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
    []
  );

  const insights = useMemo(() => {
    if (!data) return [];
    const m = data.metrics;
    const list: string[] = [];

    if (m.today_revenue > 0) {
      list.push(`You've taken in KES ${Number(m.today_revenue).toLocaleString()} today.`);
    } else {
      list.push('No revenue recorded yet today.');
    }

    if (m.ready_orders > 0) {
      list.push(`${m.ready_orders} order${m.ready_orders === 1 ? ' is' : 's are'} ready for customer pickup.`);
    }

    if (m.active_orders > 0) {
      list.push(`${m.active_orders} order${m.active_orders === 1 ? ' is' : 's are'} currently in progress.`);
    }

    if (m.month_revenue > 0) {
      const margin = m.month_revenue > 0 ? (m.month_profit / m.month_revenue) * 100 : 0;
      list.push(`Month-to-date profit margin is running at ${margin.toFixed(0)}%.`);
    }

    if (m.new_customers_this_month > 0) {
      list.push(`${m.new_customers_this_month} new customer${m.new_customers_this_month === 1 ? '' : 's'} joined this month.`);
    }

    return list.slice(0, 3);
  }, [data]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center items-center text-slate-500 text-sm font-medium gap-3">
        <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin"></div>
        Loading dashboard…
      </div>
    );
  }
  if (!data) {
    return (
      <div className="py-16 text-center text-sm font-medium text-red-600">
        Failed to load dashboard data.
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
      case 'washing':
      case 'processing':
        return 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20';
      case 'ready_for_pickup':
      case 'ready_for_delivery':
      case 'ready':
        return 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20';
      case 'delivered':
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  // Uniform metric card definitions — one shape, one weight, no exceptions.
  const metricCards = [
    {
      label: "Today's Revenue",
      value: `KES ${Number(data.metrics.today_revenue || 0).toLocaleString()}`,
      icon: Icon.Cash,
      tone: 'text-slate-700 border-l-slate-800 dark:text-slate-200 dark:border-l-slate-300',
    },
    {
      label: 'Month Net Profit',
      value: `KES ${Number(data.metrics.month_profit || 0).toLocaleString()}`,
      icon: Icon.TrendUp,
      tone: 'text-emerald-700 border-l-emerald-600 dark:text-emerald-400 dark:border-l-emerald-500',
    },
    {
      label: 'Active Orders',
      value: String(data.metrics.active_orders || 0),
      icon: Icon.Clipboard,
      tone: 'text-blue-700 border-l-blue-600 dark:text-blue-400 dark:border-l-blue-500',
    },
    {
      label: 'Ready for Pickup',
      value: String(data.metrics.ready_orders || data.orders_by_status?.['ready_for_pickup'] || 0),
      icon: Icon.CheckCircle,
      tone: 'text-indigo-700 border-l-indigo-600 dark:text-indigo-400 dark:border-l-indigo-500',
    },
  ];

  return (
    <div className="w-full flex flex-col gap-6 font-sans pb-12 bg-[#F4F5F7] dark:bg-slate-900 min-h-screen">
      {/* ================= GREETING PANEL ================= */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/60">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 shrink-0 rounded flex items-center justify-center bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
              {timeOfDay.icon === 'sun' ? <Icon.Sun className="w-5 h-5" /> : <Icon.Moon className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                {timeOfDay.label}, {userName}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{todayDate}</p>
            </div>
          </div>
        </div>

        {insights.length > 0 && (
          <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {insights.map((line, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <Icon.Sparkle className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-snug">{line}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= METRICS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card, i) => {
          const CardIcon = card.icon;
          return (
            <div
              key={i}
              className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-l-2 ${card.tone.split(' ').find(c => c.startsWith('border-l-'))} rounded-sm p-5 flex items-start justify-between`}
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{card.label}</p>
                <p className="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{card.value}</p>
              </div>
              <CardIcon className={`w-5 h-5 mt-0.5 ${card.tone.split(' ').find(c => c.startsWith('text-'))}`} />
            </div>
          );
        })}
      </div>

      {/* ================= MIDDLE ANALYTICS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top Ordered Services */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md p-6">
          <div className="flex items-center gap-2 mb-5">
            <Icon.Package className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Top Ordered Services</h3>
          </div>
          <div className="space-y-4">
            {data.top_items && data.top_items.length > 0 ? (
              data.top_items.map((item, index) => {
                const maxQty = Number(data.top_items[0].total_quantity);
                const pct = (Number(item.total_quantity) / maxQty) * 100;
                return (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{item.item_name}</span>
                      <span className="font-medium text-slate-500 dark:text-slate-400 tabular-nums">{item.total_quantity} qty</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700/50 h-1.5 rounded-sm overflow-hidden">
                      <div
                        className="bg-slate-800 dark:bg-indigo-400 h-full rounded-sm transition-all duration-700 ease-out"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-500">No items ordered yet.</p>
            )}
          </div>
        </div>

        {/* Customer Base */}
        <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-md p-6 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Icon.Users className="w-4 h-4 text-slate-400" />
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">Customer Base</h3>
            </div>
            <span className="text-3xl font-semibold tabular-nums block">
              {Number(data.metrics.total_customers || 0).toLocaleString()}
            </span>
            <span className="text-sm text-emerald-400 mt-2 flex items-center gap-1.5">
              <Icon.TrendUp className="w-3.5 h-3.5" />
              {data.metrics.new_customers_this_month || 0} new this month
            </span>
          </div>

          <Link
            href="/admin/customers"
            className="text-sm font-medium text-white flex items-center justify-between w-full pt-5 mt-5 border-t border-white/10 hover:text-slate-300 transition-colors"
          >
            View customer database
            <Icon.ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ================= RECENT ORDERS TABLE ================= */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md overflow-hidden">
        <div className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Recent Orders</h3>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex border border-slate-200 dark:border-slate-700 rounded-sm overflow-hidden text-xs font-medium">
              <span className="px-3 py-1.5 text-slate-500 dark:text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border-r border-slate-200 dark:border-slate-700">
                Monthly
              </span>
              <span className="px-3 py-1.5 text-slate-500 dark:text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border-r border-slate-200 dark:border-slate-700">
                Weekly
              </span>
              <span className="px-3 py-1.5 bg-slate-900 dark:bg-indigo-600 text-white cursor-pointer">Today</span>
            </div>

            {selectedOrders.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={isProcessing}
                className="border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 px-3 py-1.5 rounded-sm text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Icon.Trash className="w-3.5 h-3.5" />
                Delete ({selectedOrders.length})
              </button>
            )}
          </div>
        </div>

        {data.recent_orders && data.recent_orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
                <tr>
                  <th className="px-4 py-3 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 rounded-sm border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 focus:ring-slate-500 cursor-pointer"
                      onChange={handleSelectAll}
                      checked={data.recent_orders.length > 0 && selectedOrders.length === data.recent_orders.length}
                    />
                  </th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {data.recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        className="w-3.5 h-3.5 rounded-sm border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 focus:ring-slate-500 cursor-pointer"
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => handleSelectOne(order.id)}
                      />
                    </td>

                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-800 dark:text-indigo-400 bg-slate-50 dark:bg-indigo-500/10 border border-slate-200 dark:border-transparent px-2 py-1 rounded-sm text-xs">
                        {order.order_number || `#ORD-${order.id}`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-sm bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-medium text-xs uppercase">
                          {(order.customer?.name || 'W')[0]}
                        </div>
                        <span className="font-medium text-slate-800 dark:text-white">
                          {order.customer?.name || 'Walk-in Customer'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatDate(order.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-sm text-[11px] font-medium ${getStatusColor(order.status)}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-900 dark:text-white font-semibold tabular-nums">
                      +KES {Number(order.total_amount).toLocaleString()}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleViewOrder(order.id)}
                          className="w-8 h-8 flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-600 hover:text-slate-900 hover:border-slate-400 dark:hover:text-white rounded-sm transition-colors"
                          title="View order details"
                        >
                          <Icon.Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteSingle(order.id)}
                          disabled={isProcessing}
                          className="w-8 h-8 flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-600 hover:text-red-600 hover:border-red-300 dark:hover:text-red-400 rounded-sm transition-colors disabled:opacity-50"
                          title="Delete order"
                        >
                          <Icon.Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-12 h-12 border border-slate-200 dark:border-slate-700 rounded-sm flex items-center justify-center text-slate-300 dark:text-slate-500 mb-3">
              <Icon.Clipboard className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">No orders have been placed yet.</p>
          </div>
        )}
      </div>

      {/* ================= ORDER DETAILS MODAL ================= */}
      {isViewModalOpen && selectedOrderDetails && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 max-w-lg w-full rounded-md border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
                  {selectedOrderDetails.order_number}
                  <span className={`px-2 py-0.5 rounded-sm text-[10px] font-medium ${getStatusColor(selectedOrderDetails.status)}`}>
                    {selectedOrderDetails.status.replace(/_/g, ' ')}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">{formatDate(selectedOrderDetails.created_at)}</p>
              </div>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-600 hover:text-red-600 hover:border-red-300 rounded-sm transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Customer Info */}
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-sm p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-sm bg-slate-900 dark:bg-slate-700 flex items-center justify-center text-white font-medium text-sm uppercase">
                  {(selectedOrderDetails.customer?.name || 'W')[0]}
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">Customer</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedOrderDetails.customer?.name || 'Walk-in Customer'}
                  </p>
                  <p className="text-xs text-slate-500">{selectedOrderDetails.customer?.phone || 'No phone provided'}</p>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">Order items</h3>
                <div className="space-y-2.5">
                  {selectedOrderDetails.items && selectedOrderDetails.items.length > 0 ? (
                    selectedOrderDetails.items.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700/50 pb-2.5 last:border-0">
                        <div>
                          <p className="font-medium text-slate-800 dark:text-slate-200 text-sm">
                            {item.pricing_rule?.item_name || 'Service Item'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} x KES {Number(item.unit_price).toLocaleString()}
                          </p>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-white text-sm tabular-nums">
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
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-sm p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                    KES {(Number(selectedOrderDetails.total_amount) + Number(selectedOrderDetails.discount)).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Discount applied</span>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                    - KES {Number(selectedOrderDetails.discount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="pt-2.5 mt-2.5 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">Total paid</span>
                  <span className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                    KES {Number(selectedOrderDetails.total_amount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}