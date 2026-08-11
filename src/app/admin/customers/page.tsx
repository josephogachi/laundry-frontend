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
      setCustomers(res.data.data || res.data); // handles pagination or direct collection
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

      alert(res.data.message);
      setSelectedCustomer({ ...selectedCustomer, loyalty_balance: res.data.new_balance });
      setLoyaltyModalOpen(false);
      setPointsInput('');
      setReasonInput('');
      fetchCustomers(); // Refresh main list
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
        const row = [`"${c.name || ''}"`, `"${c.phone || ''}"`, `"${c.email || ''}"`, c.loyalty_balance, `"${c.created_at}"`];
        csvRows.push(row.join(','));
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `freshmark_customers_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } catch (err) {
      alert('Failed to export contacts');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Customer CRM & Loyalty</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage client profiles, review spending, and adjust loyalty balances.</p>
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
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-bold">Loading CRM records...</div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-bold">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-xs uppercase font-black text-slate-400">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Phone / Email</th>
                  <th className="p-4">Total Orders</th>
                  <th className="p-4">Total Spent</th>
                  <th className="p-4">Loyalty Balance</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="p-4 font-bold text-slate-900 dark:text-white">
                      {c.name}
                      <div className="text-[10px] text-slate-400 font-normal">Joined {new Date(c.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{c.phone}</div>
                      <div className="text-xs text-slate-400">{c.email || 'No email provided'}</div>
                    </td>
                    <td className="p-4 font-semibold">{c.orders_count || 0} orders</td>
                    <td className="p-4 font-black text-emerald-600">KES {Number(c.total_spent || 0).toLocaleString()}</td>
                    <td className="p-4">
                      <span className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-black">
                        {c.loyalty_balance} pts
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleViewCustomer(c.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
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
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{selectedCustomer.name}</h2>
                <p className="text-xs text-slate-500">{selectedCustomer.phone} | {selectedCustomer.email || 'No Email'}</p>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {/* Stats Overview */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Total Lifetime Spend</p>
                  <p className="text-lg font-black text-emerald-600 mt-1">KES {Number(selectedCustomer.total_spent || 0).toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Loyalty Balance</p>
                  <p className="text-lg font-black text-indigo-600 mt-1">{selectedCustomer.loyalty_balance} pts</p>
                </div>
                <div className="flex items-center justify-center">
                  <button 
                    onClick={() => setLoyaltyModalOpen(true)}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold p-3 rounded-xl text-xs transition-all shadow-sm"
                  >
                    Manage Points
                  </button>
                </div>
              </div>

              {/* Order History */}
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase mb-3">Order History</h3>
                {selectedCustomer.orders?.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No orders recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedCustomer.orders?.map((order: any) => (
                      <div key={order.id} className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{order.order_number}</p>
                          <p className="text-slate-400 mt-0.5">{new Date(order.created_at).toLocaleString()} • <span className="uppercase text-indigo-500 font-bold">{order.status}</span></p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-slate-900 dark:text-white">KES {Number(order.total_amount).toLocaleString()}</p>
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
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
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-md w-full rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">Adjust Loyalty Points</h3>
            <p className="text-xs text-slate-500 mb-6">Modify loyalty points for {selectedCustomer?.name}.</p>

            <form onSubmit={handleAdjustLoyalty} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Action</label>
                <select 
                  value={loyaltyAction} 
                  onChange={(e: any) => setLoyaltyAction(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none"
                >
                  <option value="add">Add Points (Bonus / Reward)</option>
                  <option value="subtract">Subtract Points (Redemption / Penalty)</option>
                  <option value="set">Set Exact Balance</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Points Value</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Reason / Note (Optional)</label>
                <input 
                  type="text" 
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="e.g. Customer compensation"
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setLoyaltyModalOpen(false)}
                  className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-3 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={actionLoading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm shadow-md"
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