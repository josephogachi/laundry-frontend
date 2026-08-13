'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function CustomersCRMPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Loyalty Adjustment States
  const [loyaltyModalOpen, setLoyaltyModalOpen] = useState(false);
  const [loyaltyAction, setLoyaltyAction] = useState<'add' | 'subtract' | 'set'>('add');
  const [pointsInput, setPointsInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/customers', { params: { search } });
      
      // FIXED: Bulletproof data extraction. 
      // Handles Laravel paginators (.data), custom wrappers (.customers), or direct arrays.
      const rawData = res.data?.data || res.data?.customers || res.data;
      setCustomers(Array.isArray(rawData) ? rawData : []);
      
    } catch (err) {
      console.error('Failed to load customers');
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
      alert('Failed to load customer profile');
    }
  };

  // NEW: Quick open loyalty modal directly from table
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
      fetchCustomers(); // Refresh main list to show new balance
    } catch (err) {
      alert('Failed to update loyalty balance');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportContacts = async () => {
    try {
      const res = await api.get('/admin/customers/export');
      const data = res.data;

      // Convert JSON to CSV for download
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
    } catch (err) {
      alert('Failed to export contacts. Make sure the export endpoint exists.');
    }
  };

  return (
    <div className="space-y-6 font-sans pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Customer CRM & Loyalty</h1>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Manage client profiles, review spending, and adjust loyalty balances.</p>
        </div>
        <button 
          onClick={handleExportContacts}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Export Contacts (CSV)
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
        <div className="relative flex-1">
          <svg className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          <input 
            type="text"
            placeholder="Search by name, phone number (07...), or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 transition-all"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center items-center text-slate-400 font-bold gap-3">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            Loading CRM records...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            <p className="text-slate-500 font-bold">No customers found.</p>
            <p className="text-sm text-slate-400 mt-1">Try adjusting your search criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-xs uppercase font-black text-slate-400">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact Details</th>
                  <th className="p-4">Total Orders</th>
                  <th className="p-4">Total Spent</th>
                  <th className="p-4">Loyalty Bal</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white text-base">{c.name}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Joined {new Date(c.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{c.phone}</div>
                      <div className="text-xs text-slate-400">{c.email || 'No email provided'}</div>
                    </td>
                    <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">{c.orders_count || 0} orders</td>
                    <td className="p-4 font-black text-emerald-600 dark:text-emerald-400">KES {Number(c.total_spent || 0).toLocaleString()}</td>
                    <td className="p-4">
                      <span className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-black shadow-sm">
                        {c.loyalty_balance || 0} pts
                      </span>
                    </td>
                    
                    {/* ENHANCED: Table Actions Row */}
                    <td className="p-4 flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleQuickLoyalty(c)}
                        className="bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-700 dark:text-amber-400 px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1"
                        title="Adjust Points"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Points
                      </button>
                      <button 
                        onClick={() => handleViewCustomer(c.id)}
                        className="bg-[#1a1c4b] dark:bg-indigo-600 hover:bg-black dark:hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= CUSTOMER PROFILE MODAL ================= */}
      {isDetailModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-2xl w-full rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{selectedCustomer.name}</h2>
                <p className="text-xs font-bold text-slate-500 mt-1">{selectedCustomer.phone} | {selectedCustomer.email || 'No Email'}</p>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="text-slate-400 hover:text-red-500 bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-600 rounded-full p-2 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Stats Overview */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-500/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-500/20">
                  <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Lifetime Spend</p>
                  <p className="text-lg font-black text-emerald-700 dark:text-emerald-300 mt-1">KES {Number(selectedCustomer.total_spent || 0).toLocaleString()}</p>
                </div>
                <div className="bg-indigo-50 dark:bg-indigo-500/10 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-500/20">
                  <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Loyalty Balance</p>
                  <p className="text-lg font-black text-indigo-700 dark:text-indigo-300 mt-1">{selectedCustomer.loyalty_balance || 0} pts</p>
                </div>
                <div className="flex items-center justify-center">
                  <button 
                    onClick={() => {
                      setIsDetailModalOpen(false); // Close detail view
                      setLoyaltyAction('add');
                      setPointsInput('');
                      setReasonInput('');
                      setLoyaltyModalOpen(true);   // Open loyalty view
                    }}
                    className="w-full h-full bg-amber-500 hover:bg-amber-600 text-white font-black p-3 rounded-2xl text-xs transition-all shadow-md flex flex-col items-center justify-center gap-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                    Manage Points
                  </button>
                </div>
              </div>

              {/* Order History */}
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3">Order History</h3>
                {!selectedCustomer.orders || selectedCustomer.orders.length === 0 ? (
                  <p className="text-sm text-slate-400 font-medium bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl text-center border border-dashed border-slate-200 dark:border-slate-700">No orders recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedCustomer.orders.map((order: any) => (
                      <div key={order.id} className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center text-xs transition-all hover:border-indigo-200">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">{order.order_number}</p>
                          <p className="text-slate-500 font-medium mt-1">{new Date(order.created_at).toLocaleString()} • <span className="uppercase text-indigo-500 font-black">{order.status.replace(/_/g, ' ')}</span></p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-1.5">
                          <p className="font-black text-slate-900 dark:text-white text-sm">KES {Number(order.total_amount).toLocaleString()}</p>
                          <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-bold border ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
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
        <div className="fixed inset-0 bg-slate-900/70 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-md w-full rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8">
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-1">Adjust Loyalty Points</h3>
            <p className="text-sm font-medium text-slate-500 mb-6">Modifying balance for <span className="text-indigo-600 font-bold">{selectedCustomer?.name}</span>.</p>

            <form onSubmit={handleAdjustLoyalty} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Action</label>
                <select 
                  value={loyaltyAction} 
                  onChange={(e: any) => setLoyaltyAction(e.target.value)}
                  className="w-full mt-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                >
                  <option value="add">Add Points (Bonus / Reward)</option>
                  <option value="subtract">Subtract Points (Penalty / Fix)</option>
                  <option value="set">Set Exact Balance</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Points Value</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full mt-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reason / Note (Optional)</label>
                <input 
                  type="text" 
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="e.g. Customer compensation"
                  className="w-full mt-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setLoyaltyModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold py-3.5 rounded-xl text-sm transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={actionLoading}
                  className="flex-1 bg-[#1a1c4b] dark:bg-indigo-600 hover:bg-black dark:hover:bg-indigo-500 text-white font-black py-3.5 rounded-xl text-sm shadow-md transition-all disabled:opacity-50 tracking-wide"
                >
                  {actionLoading ? 'SAVING...' : 'CONFIRM ADJUSTMENT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}