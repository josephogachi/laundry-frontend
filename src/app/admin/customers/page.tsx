'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Users: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Search: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 21l-4.35-4.35M19 11a8 8 0 11-16 0 8 8 0 0116 0z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Download: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Award: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  CheckCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 4L12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function CustomersCRMPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'spend_high' | 'loyalty_high' | 'orders_high'>('newest');
  const [filterLoyalty, setFilterLoyalty] = useState<'all' | 'has_points'>('all');
  
  // Bulk Selection States
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Loyalty Adjustment States
  const [loyaltyModalOpen, setLoyaltyModalOpen] = useState(false);
  const [loyaltyAction, setLoyaltyAction] = useState<'add' | 'subtract' | 'set'>('add');
  const [pointsInput, setPointsInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Notification Toast State
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/customers', { params: { search } });
      const responseData = res.data;
      let extractedList: any[] = [];

      if (Array.isArray(responseData)) {
        extractedList = responseData;
      } else if (responseData && Array.isArray(responseData.data)) {
        extractedList = responseData.data;
      } else if (responseData && Array.isArray(responseData.customers)) {
        extractedList = responseData.customers;
      }

      setCustomers(extractedList);
      setSelectedIds([]); // reset selection on fetch
    } catch (err) {
      console.error('Failed to load customers', err);
      setCustomers([]);
      setNotification({ type: 'error', message: 'Failed to load customer CRM records.' });
    } finally {
      setLoading(false);
    }
  };

  const handleViewCustomer = async (id: number) => {
    try {
      const res = await api.get(`/admin/customers/${id}`);
      setSelectedCustomer(res.data);
      setIsDetailModalOpen(true);
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to load customer profile.' });
    }
  };

  const handleQuickLoyalty = (customer: any) => {
    setSelectedCustomer(customer);
    setLoyaltyAction('add');
    setPointsInput('');
    setReasonInput('');
    setLoyaltyModalOpen(true);
  };

  const handleAdjustLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setActionLoading(true);

    try {
      const res = await api.post(`/admin/customers/${selectedCustomer.id}/loyalty`, {
        action: loyaltyAction,
        points: Number(pointsInput),
        reason: reasonInput,
      });

      setSelectedCustomer({ ...selectedCustomer, loyalty_balance: res.data.new_balance });
      setLoyaltyModalOpen(false);
      setPointsInput('');
      setReasonInput('');
      setNotification({ type: 'success', message: 'Loyalty balance updated successfully.' });
      fetchCustomers(); 
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to update loyalty balance.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportContacts = async () => {
    try {
      const res = await api.get('/admin/customers/export');
      const data = res.data;

      const headers = ['Name', 'Phone', 'Email', 'Loyalty Balance', 'Joined Date'];
      const csvRows = [headers.join(',')];

      data.forEach((c: any) => {
        const row = [`"${c.name || ''}"`, `"${c.phone || ''}"`, `"${c.email || ''}"`, c.loyalty_balance || 0, `"${new Date(c.created_at).toLocaleDateString()}"`];
        csvRows.push(row.join(','));
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `freshmark_customers_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      setNotification({ type: 'success', message: 'Contacts exported successfully.' });
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to export contacts. Check endpoint configuration.' });
    }
  };

  // Bulk Selection Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(processedCustomers.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} selected customer(s)?`)) return;

    setBulkDeleting(true);
    try {
      await api.post('/admin/customers/bulk-delete', { ids: selectedIds });
      setNotification({ type: 'success', message: `${selectedIds.length} customer(s) deleted successfully.` });
      setSelectedIds([]);
      fetchCustomers();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to delete selected customers. Ensure backend bulk-delete route is configured.' });
    } finally {
      setBulkDeleting(false);
    }
  };

  // Processed filtering and sorting
  const processedCustomers = customers
    .filter(c => {
      if (filterLoyalty === 'has_points') {
        return Number(c.loyalty_balance || 0) > 0;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'spend_high') {
        return Number(b.total_spent || 0) - Number(a.total_spent || 0);
      }
      if (sortBy === 'loyalty_high') {
        return Number(b.loyalty_balance || 0) - Number(a.loyalty_balance || 0);
      }
      if (sortBy === 'orders_high') {
        return Number(b.orders_count || 0) - Number(a.orders_count || 0);
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  return (
    <div className="w-full flex flex-col gap-6 relative bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-12 font-sans">
      
      {/* Unified Notification Toast */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-md shadow-lg border animate-in fade-in slide-in-from-top-4 ${
          notification.type === 'success' 
            ? 'bg-white border-emerald-200 text-emerald-800 dark:bg-slate-800 dark:border-emerald-500/30 dark:text-emerald-400' 
            : 'bg-white border-red-200 text-red-800 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400'
        }`}>
          {notification.type === 'success' ? <Icon.CheckCircle className="w-5 h-5" /> : <Icon.AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-medium">{notification.message}</p>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.Users className="w-5 h-5 text-slate-500" />
            Customer CRM & Loyalty
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Manage client profiles, review spending, and adjust loyalty balances (Conversion: 25 pts = KES 10).</p>
        </div>
        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button 
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-sm text-sm transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
              {bulkDeleting ? <Icon.Spinner className="w-4 h-4" /> : <Icon.Trash className="w-4 h-4" />}
              Delete Selected ({selectedIds.length})
            </button>
          )}
          <button 
            onClick={handleExportContacts}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded-sm text-sm transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
          >
            <Icon.Download className="w-4 h-4" />
            Export Contacts (CSV)
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-md border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon.Search className="w-4 h-4" />
          </div>
          <input 
            type="text"
            placeholder="Search by name, phone number (07...), or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-9 ${inputClass}`}
          />
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">Filter:</span>
            <select 
              value={filterLoyalty} 
              onChange={(e: any) => setFilterLoyalty(e.target.value)}
              className="border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2 text-xs font-medium outline-none focus:ring-1 focus:ring-slate-400 text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Customers</option>
              <option value="has_points">Has Loyalty Points</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">Sort:</span>
            <select 
              value={sortBy} 
              onChange={(e: any) => setSortBy(e.target.value)}
              className="border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2 text-xs font-medium outline-none focus:ring-1 focus:ring-slate-400 text-slate-700 dark:text-slate-200"
            >
              <option value="newest">Newest Joined</option>
              <option value="spend_high">Highest Lifetime Spend</option>
              <option value="loyalty_high">Highest Loyalty Balance</option>
              <option value="orders_high">Most Orders</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center items-center text-slate-400 gap-3">
            <Icon.Spinner className="w-5 h-5" />
            <span className="text-sm font-medium">Loading CRM records...</span>
          </div>
        ) : processedCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <Icon.Users className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-700 dark:text-slate-300 font-medium text-sm">No customers found.</p>
            <p className="text-xs text-slate-500 mt-1">Try adjusting your search criteria or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900/40 text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-4 w-10">
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={processedCustomers.length > 0 && selectedIds.length === processedCustomers.length}
                      className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-4 h-4 cursor-pointer" 
                    />
                  </th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact Details</th>
                  <th className="p-4">Total Orders</th>
                  <th className="p-4">Total Spent</th>
                  <th className="p-4">Loyalty Points & Value</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {processedCustomers.map((c) => {
                  const points = Number(c.loyalty_balance || 0);
                  const worthKsh = points * 0.40; // 25 pts = 10 KES => 1 pt = 0.40 KES
                  const isSelected = selectedIds.includes(c.id);

                  return (
                    <tr key={c.id} className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors ${isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''}`}>
                      <td className="p-4">
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => handleSelectOne(c.id)}
                          className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-4 h-4 cursor-pointer" 
                        />
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-white">{c.name}</div>
                        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Joined {new Date(c.created_at).toLocaleDateString()}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">{c.phone}</div>
                        <div className="text-xs text-slate-500">{c.email || 'No email provided'}</div>
                      </td>
                      <td className="p-4 font-medium text-slate-700 dark:text-slate-300 tabular-nums">{c.orders_count || 0} orders</td>
                      <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">KES {Number(c.total_spent || 0).toLocaleString()}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20 px-2.5 py-1 rounded-sm text-xs font-semibold tabular-nums w-fit">
                            {points.toLocaleString()} pts
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                            Worth KES {worthKsh.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleQuickLoyalty(c)}
                          className="bg-amber-50 hover:bg-amber-100 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-400 text-amber-700 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors flex items-center gap-1.5"
                          title="Adjust Points"
                        >
                          <Icon.Award className="w-3.5 h-3.5" />
                          Points
                        </button>
                        <button 
                          onClick={() => handleViewCustomer(c.id)}
                          className="bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white px-3 py-1.5 rounded-sm text-xs font-medium transition-colors shadow-sm"
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= CUSTOMER PROFILE MODAL ================= */}
      {isDetailModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-2xl w-full rounded-md border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{selectedCustomer.name}</h2>
                <p className="text-xs font-medium text-slate-500 mt-1 tabular-nums">{selectedCustomer.phone} | {selectedCustomer.email || 'No Email'}</p>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-sm border border-emerald-200 dark:border-emerald-500/20">
                  <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Lifetime Spend</p>
                  <p className="text-lg font-semibold text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">KES {Number(selectedCustomer.total_spent || 0).toLocaleString()}</p>
                </div>
                <div className="bg-indigo-50 dark:bg-indigo-500/10 p-4 rounded-sm border border-indigo-200 dark:border-indigo-500/20">
                  <p className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Loyalty Balance</p>
                  <p className="text-lg font-semibold text-indigo-700 dark:text-indigo-300 mt-1 tabular-nums">
                    {Number(selectedCustomer.loyalty_balance || 0).toLocaleString()} pts
                  </p>
                  <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 mt-0.5 tabular-nums">
                    Worth KES {(Number(selectedCustomer.loyalty_balance || 0) * 0.40).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="flex items-center">
                  <button 
                    onClick={() => {
                      setIsDetailModalOpen(false);
                      setLoyaltyAction('add');
                      setPointsInput('');
                      setReasonInput('');
                      setLoyaltyModalOpen(true);
                    }}
                    className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium p-3 rounded-sm text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 h-full"
                  >
                    <Icon.Award className="w-4 h-4" />
                    Manage Points
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Order History</h3>
                {!selectedCustomer.orders || selectedCustomer.orders.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium bg-slate-50 dark:bg-slate-900/40 p-6 rounded-sm text-center border border-dashed border-slate-200 dark:border-slate-700">No orders recorded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedCustomer.orders.map((order: any) => (
                      <div key={order.id} className="bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-sm border border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">{order.order_number}</p>
                          <p className="text-slate-500 font-medium mt-0.5">{new Date(order.created_at).toLocaleString()} • <span className="uppercase text-indigo-600 dark:text-indigo-400 font-semibold">{order.status.replace(/_/g, ' ')}</span></p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-1">
                          <p className="font-semibold text-slate-900 dark:text-white text-sm tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                          <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-semibold border ${order.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400'}`}>
                            {order.payment_status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ================= LOYALTY ADJUSTMENT MODAL ================= */}
      {loyaltyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-sm w-full rounded-md border border-slate-200 dark:border-slate-700 shadow-xl p-5 sm:p-6 flex flex-col">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Adjust Loyalty Points</h3>
            <p className="text-xs text-slate-500 mb-5">Modifying balance for <span className="text-slate-900 dark:text-white font-semibold">{selectedCustomer?.name}</span>.</p>

            <form onSubmit={handleAdjustLoyalty} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Action</label>
                <select 
                  value={loyaltyAction} 
                  onChange={(e: any) => setLoyaltyAction(e.target.value)}
                  className={inputClass}
                >
                  <option value="add">Add Points (Bonus / Reward)</option>
                  <option value="subtract">Subtract Points (Penalty / Fix)</option>
                  <option value="set">Set Exact Balance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Points Value</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  placeholder="e.g. 100"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Reason / Note (Optional)</label>
                <input 
                  type="text" 
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="e.g. Customer compensation"
                  className={inputClass}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setLoyaltyModalOpen(false)}
                  className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-sm text-sm hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={actionLoading}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-sm transition-colors shadow-sm disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}