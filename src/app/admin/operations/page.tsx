'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Printer: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="14" width="12" height="8" rx="1" />
    </svg>
  ),
  AlertTriangle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 9v4M12 17h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  CheckCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 4L12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  ),
  Activity: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
};

export default function OperationsDashboard() {
  const [activeTab, setActiveTab] = useState<'expenses' | 'stock' | 'purchases' | 'usage'>('expenses');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Notification State for uniform feedback
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Data States
  const [expenses, setExpenses] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [usageLogs, setUsageLogs] = useState<any[]>([]);

  // Form States
  const [expenseForm, setExpenseForm] = useState({ category: 'water bill', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '' });
  const [customCategory, setCustomCategory] = useState(''); // New state for custom "Other" category
  const [stockForm, setStockForm] = useState({ name: '', category: 'Detergent', current_quantity: '', unit: 'Ltrs' });
  const [purchaseForm, setPurchaseForm] = useState({ stock_item_id: '', item_name: '', quantity: '', total_cost: '', purchase_date: new Date().toISOString().split('T')[0], supplier: '' });
  const [usageForm, setUsageForm] = useState({ stock_item_id: '', quantity_used: '', usage_date: new Date().toISOString().split('T')[0], notes: '' });

  // Categories
  const expenseCategories = ['water bill', 'electricity bill', 'rent', 'repairs & equipment maintenance', 'expertise consultation', 'meals', 'transport', 'airtime', 'stationery', 'marketing', 'equipment replacement', 'internet', 'licences and permits', 'premises maintenance and service', 'packaging', 'accounting', 'labour', 'Other'];
  const stockCategories = ['Detergent', 'Softener', 'Rust remover', 'Stain remover', 'Hydrogen peroxide', 'Packaging', 'Other'];

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Fetch stock items globally for the warning banner regardless of active tab
  useEffect(() => {
    fetchGlobalStock();
  }, []);

  useEffect(() => {
    fetchData(activeTab);
  }, [activeTab]);

  const fetchGlobalStock = async () => {
    try {
      const res = await api.get('/admin/stock');
      setStockItems(res.data);
    } catch (err) {
      console.error('Failed to load global stock alerts');
    }
  };

  const fetchData = async (tab: string) => {
    setLoading(true);
    try {
      if (tab === 'expenses') {
        const res = await api.get('/admin/expenses');
        setExpenses(res.data);
      } else if (tab === 'stock') {
        await fetchGlobalStock();
      } else if (tab === 'purchases') {
        const res = await api.get('/admin/purchases');
        setPurchases(res.data);
      } else if (tab === 'usage') {
        const res = await api.get('/admin/stock-usage');
        setUsageLogs(res.data);
        if (stockItems.length === 0) await fetchGlobalStock();
      }
    } catch (err: any) {
      setNotification({ type: 'error', message: 'Failed to load data from the server.' });
    } finally {
      setLoading(false);
    }
  };

  // --- SUBMIT HANDLERS ---
  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...expenseForm };
      
      // Override the category if "Other" is selected
      if (payload.category === 'Other') {
        if (!customCategory.trim()) {
          setNotification({ type: 'error', message: 'Please specify the custom category name.' });
          setSubmitting(false);
          return;
        }
        payload.category = customCategory.trim();
      }

      await api.post('/admin/expenses', payload);
      setExpenseForm({ category: 'water bill', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '' });
      setCustomCategory(''); // Reset custom category input
      setNotification({ type: 'success', message: 'Expense recorded successfully.' });
      fetchData('expenses');
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to add expense. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/stock', stockForm);
      setStockForm({ name: '', category: 'Detergent', current_quantity: '', unit: 'Ltrs' });
      setNotification({ type: 'success', message: 'New item added to inventory.' });
      fetchData('stock');
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to add stock item.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...purchaseForm };
      if (payload.stock_item_id) {
        payload.item_name = stockItems.find(s => s.id.toString() === payload.stock_item_id)?.name || payload.item_name;
      }
      await api.post('/admin/purchases', payload);
      setPurchaseForm({ ...purchaseForm, quantity: '', total_cost: '', item_name: '', supplier: '' });
      setNotification({ type: 'success', message: 'Purchase logged and stock updated.' });
      fetchData('purchases');
      fetchGlobalStock(); 
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to record purchase.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUsageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/stock-usage', usageForm);
      setUsageForm({ ...usageForm, quantity_used: '', notes: '' });
      setNotification({ type: 'success', message: 'Stock usage recorded and inventory deducted.' });
      fetchData('usage');
      fetchGlobalStock();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to record stock usage.' });
    } finally {
      setSubmitting(false);
    }
  };

  // Identify low stock items (Assume < 5 is the warning threshold)
  const lowStockItems = stockItems.filter(item => Number(item.current_quantity) < 5);

  // Shared Input Class
  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  return (
    <div className="w-full flex flex-col gap-6 relative bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-12 font-sans">
      
      {/* Unified Notification Toast */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-md shadow-lg border animate-in fade-in slide-in-from-top-4 print:hidden ${
          notification.type === 'success' 
            ? 'bg-white border-emerald-200 text-emerald-800 dark:bg-slate-800 dark:border-emerald-500/30 dark:text-emerald-400' 
            : 'bg-white border-red-200 text-red-800 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400'
        }`}>
          {notification.type === 'success' ? <Icon.CheckCircle className="w-5 h-5" /> : <Icon.AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-medium">{notification.message}</p>
        </div>
      )}

      {/* Print Header (Only visible when printing reports) */}
      <div className="hidden print:block mb-6 border-b border-black pb-4">
        <h1 className="text-xl font-bold uppercase tracking-wider">FRESHMARK DRY CLEANERS</h1>
        <h2 className="text-sm font-medium mt-1">Operations & Finance Report: {activeTab.toUpperCase()}</h2>
        <p className="text-xs text-slate-500 mt-1">Generated on: {new Date().toLocaleString()}</p>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700 print:hidden">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.Activity className="w-5 h-5 text-slate-500" />
            Operations & Finance
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Manage expenses, stock inventory, purchasing, and usage logs.</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium text-sm py-2 px-4 rounded-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 shadow-sm whitespace-nowrap"
        >
          <Icon.Printer className="w-4 h-4" />
          Generate Report
        </button>
      </div>
      
      {/* GLOBAL LOW STOCK WARNING BANNER */}
      {lowStockItems.length > 0 && (
        <div className="bg-white border border-amber-200 text-amber-800 p-4 rounded-md shadow-sm flex items-start gap-3 print:hidden dark:bg-slate-800 dark:border-amber-500/30 dark:text-amber-400">
          <Icon.AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-500 mt-0.5" />
          <div>
            <h3 className="font-semibold text-sm">Low Stock Alert</h3>
            <p className="text-xs mt-1 text-slate-600 dark:text-slate-400">
              The following items are running critically low: 
              <span className="font-medium text-amber-700 dark:text-amber-300"> {lowStockItems.map(i => `${i.name} (${i.current_quantity} ${i.unit})`).join(', ')}</span>. 
              Please restock via the Purchases tab.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md flex overflow-x-auto print:hidden p-1">
        {['expenses', 'stock', 'usage', 'purchases'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 min-w-[120px] py-2.5 px-4 text-sm font-medium rounded-sm transition-colors capitalize text-center ${
              activeTab === tab 
                ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-600' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
            }`}
          >
            {tab === 'usage' ? 'Stock Usage' : tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* FORM SECTION (LEFT COLUMN) - Hidden when printing */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-5 rounded-md border border-slate-200 dark:border-slate-700 h-fit print:hidden">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/60 capitalize">
            Record {activeTab === 'usage' ? 'Daily Usage' : `New ${activeTab}`}
          </h2>
          
          {/* Expense Form */}
          {activeTab === 'expenses' && (
            <form onSubmit={handleExpenseSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                <select value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value})} className={inputClass}>
                  {expenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Dynamic Input for "Other" Category */}
              {expenseForm.category === 'Other' && (
                <div className="animate-in fade-in zoom-in duration-200">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Specify Category Name</label>
                  <input type="text" required value={customCategory} onChange={e => setCustomCategory(e.target.value)} className={inputClass} placeholder="e.g. Software Subscription" />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Amount (KES)</label>
                <input type="number" required value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} className={inputClass} placeholder="0.00" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Date</label>
                <input type="date" required value={expenseForm.expense_date} onChange={e => setExpenseForm({...expenseForm, expense_date: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Description (Optional)</label>
                <textarea value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} className={inputClass} rows={3} placeholder="Details..."></textarea>
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-slate-900 dark:bg-indigo-600 text-white font-medium text-sm py-2.5 rounded-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                {submitting && <Icon.Spinner className="w-4 h-4" />} Save Expense
              </button>
            </form>
          )}

          {/* Stock Form */}
          {activeTab === 'stock' && (
            <form onSubmit={handleStockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Item Name</label>
                <input type="text" required value={stockForm.name} onChange={e => setStockForm({...stockForm, name: e.target.value})} className={inputClass} placeholder="e.g. Omo Powder" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                <select value={stockForm.category} onChange={e => setStockForm({...stockForm, category: e.target.value})} className={inputClass}>
                  {stockCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Initial Qty</label>
                  <input type="number" required value={stockForm.current_quantity} onChange={e => setStockForm({...stockForm, current_quantity: e.target.value})} className={inputClass} placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Unit</label>
                  <select value={stockForm.unit} onChange={e => setStockForm({...stockForm, unit: e.target.value})} className={inputClass}>
                    <option value="Ltrs">Litres (Ltrs)</option>
                    <option value="Kgs">Kilograms (Kgs)</option>
                    <option value="Pcs">Pieces (Pcs)</option>
                    <option value="Bags">Bags</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-slate-900 dark:bg-indigo-600 text-white font-medium text-sm py-2.5 rounded-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                {submitting && <Icon.Spinner className="w-4 h-4" />} Add Inventory Item
              </button>
            </form>
          )}

          {/* Usage Form */}
          {activeTab === 'usage' && (
            <form onSubmit={handleUsageSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Item Used</label>
                <select required value={usageForm.stock_item_id} onChange={e => setUsageForm({...usageForm, stock_item_id: e.target.value})} className={inputClass}>
                  <option value="">Select Item from Stock...</option>
                  {stockItems.map(s => <option key={s.id} value={s.id}>{s.name} ({s.current_quantity} {s.unit} remaining)</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Quantity Used</label>
                <input type="number" step="0.01" required value={usageForm.quantity_used} onChange={e => setUsageForm({...usageForm, quantity_used: e.target.value})} className={inputClass} placeholder="e.g. 2.5" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Date Used</label>
                <input type="date" required value={usageForm.usage_date} onChange={e => setUsageForm({...usageForm, usage_date: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Notes (Optional)</label>
                <textarea value={usageForm.notes} onChange={e => setUsageForm({...usageForm, notes: e.target.value})} className={inputClass} rows={2} placeholder="e.g. End of day wash shift"></textarea>
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-slate-900 dark:bg-indigo-600 text-white font-medium text-sm py-2.5 rounded-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                {submitting && <Icon.Spinner className="w-4 h-4" />} Record Usage
              </button>
            </form>
          )}

          {/* Purchase Form */}
          {activeTab === 'purchases' && (
            <form onSubmit={handlePurchaseSubmit} className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-sm border border-slate-200 dark:border-slate-700">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Restock Existing Item?</label>
                <select value={purchaseForm.stock_item_id} onChange={e => setPurchaseForm({...purchaseForm, stock_item_id: e.target.value})} className={inputClass}>
                  <option value="">No, this is a one-off purchase</option>
                  {stockItems.map(s => <option key={s.id} value={s.id}>Restock: {s.name} ({s.category})</option>)}
                </select>
                <p className="text-[10px] text-slate-500 mt-2">Selecting an item above automatically adds the quantity to your stock.</p>
              </div>
              
              {!purchaseForm.stock_item_id && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Item Name</label>
                  <input type="text" required value={purchaseForm.item_name} onChange={e => setPurchaseForm({...purchaseForm, item_name: e.target.value})} className={inputClass} placeholder="What did you buy?" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Qty Bought</label>
                  <input type="number" required value={purchaseForm.quantity} onChange={e => setPurchaseForm({...purchaseForm, quantity: e.target.value})} className={inputClass} placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Cost</label>
                  <input type="number" required value={purchaseForm.total_cost} onChange={e => setPurchaseForm({...purchaseForm, total_cost: e.target.value})} className={inputClass} placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Supplier (Optional)</label>
                <input type="text" value={purchaseForm.supplier} onChange={e => setPurchaseForm({...purchaseForm, supplier: e.target.value})} className={inputClass} placeholder="e.g. Naivas Supermarket" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Date</label>
                <input type="date" required value={purchaseForm.purchase_date} onChange={e => setPurchaseForm({...purchaseForm, purchase_date: e.target.value})} className={inputClass} />
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-slate-900 dark:bg-indigo-600 text-white font-medium text-sm py-2.5 rounded-sm hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                {submitting && <Icon.Spinner className="w-4 h-4" />} Record Purchase
              </button>
            </form>
          )}
        </div>

        {/* DATA TABLES (RIGHT COLUMN) - Expands to full width when printing */}
        <div className="lg:col-span-2 print:col-span-3 bg-white dark:bg-slate-800 rounded-md print:rounded-none border border-slate-200 dark:border-slate-700 print:border-none overflow-hidden flex flex-col">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3">
              <Icon.Spinner className="w-5 h-5" />
              <span className="text-sm font-medium">Loading records...</span>
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar flex-1">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:text-black">
                <thead className="bg-slate-50 dark:bg-slate-900/40 print:bg-white text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider print:text-black print:border-b border-b border-slate-200 dark:border-slate-700 print:border-black">
                  
                  {activeTab === 'expenses' && (
                    <tr>
                      <th className="p-4 print:py-2">Date</th>
                      <th className="p-4 print:py-2">Category</th>
                      <th className="p-4 print:py-2">Description</th>
                      <th className="p-4 print:py-2 text-right">Amount</th>
                    </tr>
                  )}
                  
                  {activeTab === 'stock' && (
                    <tr>
                      <th className="p-4 print:py-2">Item Name</th>
                      <th className="p-4 print:py-2">Category</th>
                      <th className="p-4 print:py-2 text-right">Current Stock</th>
                      <th className="p-4 print:py-2 text-center print:hidden">Status</th>
                    </tr>
                  )}

                  {activeTab === 'usage' && (
                    <tr>
                      <th className="p-4 print:py-2">Date</th>
                      <th className="p-4 print:py-2">Item Used</th>
                      <th className="p-4 print:py-2 text-center">Qty Deducted</th>
                      <th className="p-4 print:py-2">Notes</th>
                    </tr>
                  )}
                  
                  {activeTab === 'purchases' && (
                    <tr>
                      <th className="p-4 print:py-2">Date</th>
                      <th className="p-4 print:py-2">Item (Supplier)</th>
                      <th className="p-4 print:py-2">Qty</th>
                      <th className="p-4 print:py-2 text-right">Cost</th>
                    </tr>
                  )}

                </thead>
                
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 print:divide-slate-300">
                  
                  {activeTab === 'expenses' && expenses.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 print:hover:bg-transparent transition-colors">
                      <td className="p-4 print:py-2 whitespace-nowrap font-medium text-slate-900 dark:text-white print:text-black">{new Date(e.expense_date).toLocaleDateString()}</td>
                      <td className="p-4 print:py-2 capitalize">
                        <span className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 print:bg-transparent print:border-none print:p-0 print:text-black px-2 py-0.5 rounded-sm text-[10px] font-semibold tracking-wider">
                          {e.category}
                        </span>
                      </td>
                      <td className="p-4 print:py-2 truncate max-w-[200px] text-sm">{e.description || '-'}</td>
                      <td className="p-4 print:py-2 text-right font-semibold text-slate-900 dark:text-white print:text-black tabular-nums">KES {Number(e.amount).toLocaleString()}</td>
                    </tr>
                  ))}

                  {activeTab === 'stock' && stockItems.map(s => {
                    const isLow = Number(s.current_quantity) < 5;
                    return (
                      <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 print:hover:bg-transparent transition-colors">
                        <td className="p-4 print:py-2 font-medium text-slate-900 dark:text-white print:text-black">{s.name}</td>
                        <td className="p-4 print:py-2 text-slate-500 dark:text-slate-400 print:text-black text-sm">{s.category}</td>
                        <td className="p-4 print:py-2 text-right">
                          <span className={`font-semibold tabular-nums ${isLow ? 'text-amber-600 dark:text-amber-500 print:text-black' : 'text-slate-900 dark:text-white print:text-black'}`}>
                            {s.current_quantity} {s.unit}
                          </span>
                        </td>
                        <td className="p-4 print:py-2 text-center print:hidden">
                          {isLow ? (
                            <span className="bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 px-2.5 py-1 rounded-sm text-[10px] font-semibold uppercase tracking-wider">Low Stock</span>
                          ) : (
                            <span className="bg-slate-50 text-slate-600 border border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 px-2.5 py-1 rounded-sm text-[10px] font-semibold uppercase tracking-wider">Healthy</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}

                  {activeTab === 'usage' && usageLogs.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 print:hover:bg-transparent transition-colors">
                      <td className="p-4 print:py-2 whitespace-nowrap font-medium text-slate-900 dark:text-white print:text-black">{new Date(u.usage_date).toLocaleDateString()}</td>
                      <td className="p-4 print:py-2 font-medium text-slate-900 dark:text-white print:text-black">{u.stock_item?.name || 'Deleted Item'}</td>
                      <td className="p-4 print:py-2 text-center font-semibold text-slate-600 dark:text-slate-300 print:text-black tabular-nums">-{u.quantity_used} {u.stock_item?.unit}</td>
                      <td className="p-4 print:py-2 text-slate-500 dark:text-slate-400 print:text-black truncate max-w-[200px] text-sm">{u.notes || '-'}</td>
                    </tr>
                  ))}

                  {activeTab === 'purchases' && purchases.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 print:hover:bg-transparent transition-colors">
                      <td className="p-4 print:py-2 whitespace-nowrap font-medium text-slate-900 dark:text-white print:text-black">{new Date(p.purchase_date).toLocaleDateString()}</td>
                      <td className="p-4 print:py-2">
                        <div className="font-medium text-slate-900 dark:text-white print:text-black">{p.item_name}</div>
                        {p.supplier && <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5 print:text-black">From: {p.supplier}</div>}
                      </td>
                      <td className="p-4 print:py-2 font-medium print:text-black tabular-nums">{p.quantity}</td>
                      <td className="p-4 print:py-2 text-right font-semibold text-slate-900 dark:text-white print:text-black tabular-nums">KES {Number(p.total_cost).toLocaleString()}</td>
                    </tr>
                  ))}

                  {/* Empty States */}
                  {((activeTab === 'expenses' && expenses.length === 0) ||
                    (activeTab === 'stock' && stockItems.length === 0) ||
                    (activeTab === 'usage' && usageLogs.length === 0) ||
                    (activeTab === 'purchases' && purchases.length === 0)) && !loading && (
                    <tr>
                      <td colSpan={4} className="p-10 text-center text-slate-500 text-sm font-medium">
                        No records found for {activeTab}.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}