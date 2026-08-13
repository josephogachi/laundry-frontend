'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function OperationsDashboard() {
  const [activeTab, setActiveTab] = useState<'expenses' | 'stock' | 'purchases' | 'usage'>('expenses');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Data States
  const [expenses, setExpenses] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [usageLogs, setUsageLogs] = useState<any[]>([]); // New state for stock usage

  // Form States
  const [expenseForm, setExpenseForm] = useState({ category: 'water bill', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '' });
  const [stockForm, setStockForm] = useState({ name: '', category: 'Detergent', current_quantity: '', unit: 'Ltrs' });
  const [purchaseForm, setPurchaseForm] = useState({ stock_item_id: '', item_name: '', quantity: '', total_cost: '', purchase_date: new Date().toISOString().split('T')[0], supplier: '' });
  const [usageForm, setUsageForm] = useState({ stock_item_id: '', quantity_used: '', usage_date: new Date().toISOString().split('T')[0], notes: '' }); // New usage form

  // Categories
  const expenseCategories = ['water bill', 'electricity bill', 'rent', 'repairs & equipment maintenance', 'expertise consultation', 'meals', 'transport', 'airtime', 'stationery', 'marketing', 'equipment replacement', 'internet', 'licences and permits', 'premises maintenance and service', 'packaging', 'accounting', 'labour'];
  const stockCategories = ['Detergent', 'Softener', 'Rust remover', 'Stain remover', 'Hydrogen peroxide', 'Packaging', 'Other'];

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
    setError('');
    try {
      if (tab === 'expenses') {
        const res = await api.get('/admin/expenses');
        setExpenses(res.data);
      } else if (tab === 'stock') {
        await fetchGlobalStock(); // Refresh stock
      } else if (tab === 'purchases') {
        const res = await api.get('/admin/purchases');
        setPurchases(res.data);
      } else if (tab === 'usage') {
        const res = await api.get('/admin/stock-usage');
        setUsageLogs(res.data);
        if (stockItems.length === 0) await fetchGlobalStock(); // Ensure stock items exist for the dropdown
      }
    } catch (err: any) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  // --- SUBMIT HANDLERS ---
  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/expenses', expenseForm);
      setExpenseForm({ ...expenseForm, amount: '', description: '' });
      fetchData('expenses');
    } catch (err) {
      setError('Failed to add expense');
    }
  };

  const handleStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/stock', stockForm);
      setStockForm({ name: '', category: 'Detergent', current_quantity: '', unit: 'Ltrs' });
      fetchData('stock');
    } catch (err) {
      setError('Failed to add stock item');
    }
  };

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...purchaseForm };
      if (payload.stock_item_id) {
        payload.item_name = stockItems.find(s => s.id.toString() === payload.stock_item_id)?.name || payload.item_name;
      }
      await api.post('/admin/purchases', payload);
      setPurchaseForm({ ...purchaseForm, quantity: '', total_cost: '', item_name: '', supplier: '' });
      fetchData('purchases');
      fetchGlobalStock(); // Refresh stock to clear warnings if restocked
    } catch (err) {
      setError('Failed to add purchase');
    }
  };

  const handleUsageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // The backend should deduct this quantity from the stock item's current_quantity
      await api.post('/admin/stock-usage', usageForm);
      setUsageForm({ ...usageForm, quantity_used: '', notes: '' });
      fetchData('usage');
      fetchGlobalStock(); // Refresh global stock to update warnings immediately
    } catch (err) {
      setError('Failed to record stock usage');
    }
  };

  // Identify low stock items (Assume < 5 is the warning threshold)
  const lowStockItems = stockItems.filter(item => Number(item.current_quantity) < 5);

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      
      {/* Print Header (Only visible when printing reports) */}
      <div className="hidden print:block mb-8 text-center border-b-2 border-black pb-4">
        <h1 className="text-3xl font-black uppercase">FRESHMARK DRY CLEANERS</h1>
        <h2 className="text-xl font-bold mt-1">Operations & Finance Report: {activeTab.toUpperCase()}</h2>
        <p className="text-sm font-medium mt-1">Generated on: {new Date().toLocaleString()}</p>
      </div>

      <div className="max-w-7xl mx-auto print:max-w-none">
        
        <div className="flex justify-between items-center mb-6 print:hidden">
          <h1 className="text-3xl font-black text-[#1a1c4b]">Operations & Finance</h1>
          <button 
            onClick={() => window.print()}
            className="bg-white border border-slate-200 text-[#1a1c4b] font-bold py-2 px-4 rounded-lg shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
            Generate Report
          </button>
        </div>
        
        {/* GLOBAL LOW STOCK WARNING BANNER */}
        {lowStockItems.length > 0 && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-xl shadow-sm flex items-start gap-3 print:hidden">
            <svg className="w-6 h-6 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            <div>
              <h3 className="text-red-800 font-bold text-sm">Low Stock Alert</h3>
              <p className="text-red-600 text-xs mt-1 font-medium">
                The following items are running critically low: 
                <span className="font-bold"> {lowStockItems.map(i => `${i.name} (${i.current_quantity} ${i.unit})`).join(', ')}</span>. 
                Please restock via the Purchases tab.
              </p>
            </div>
          </div>
        )}

        {error && <div className="bg-red-50 text-red-600 p-3 mb-4 rounded-xl text-sm font-bold print:hidden">{error}</div>}

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 overflow-x-auto print:hidden">
          {['expenses', 'stock', 'usage', 'purchases'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 rounded-xl font-bold text-sm capitalize transition-all whitespace-nowrap ${activeTab === tab ? 'bg-[#1a1c4b] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              {tab === 'usage' ? 'Stock Usage' : tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* FORM SECTION (LEFT COLUMN) - Hidden when printing */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit print:hidden">
            <h2 className="text-xl font-black text-[#1a1c4b] mb-4 capitalize">Record {activeTab === 'usage' ? 'Daily Usage' : `New ${activeTab}`}</h2>
            
            {/* Expense Form */}
            {activeTab === 'expenses' && (
              <form onSubmit={handleExpenseSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <select value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none">
                    {expenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Amount (KES)</label>
                  <input type="number" required value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="0.00" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
                  <input type="date" required value={expenseForm.expense_date} onChange={e => setExpenseForm({...expenseForm, expense_date: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Description (Optional)</label>
                  <textarea value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" rows={3} placeholder="Details..."></textarea>
                </div>
                <button type="submit" className="w-full bg-[#1a1c4b] text-white font-bold py-3 rounded-xl hover:bg-indigo-900 transition-all text-sm">Save Expense</button>
              </form>
            )}

            {/* Stock Form (For adding new items to inventory) */}
            {activeTab === 'stock' && (
              <form onSubmit={handleStockSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Item Name</label>
                  <input type="text" required value={stockForm.name} onChange={e => setStockForm({...stockForm, name: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="e.g. Omo Powder" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <select value={stockForm.category} onChange={e => setStockForm({...stockForm, category: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none">
                    {stockCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Initial Qty</label>
                    <input type="number" required value={stockForm.current_quantity} onChange={e => setStockForm({...stockForm, current_quantity: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="0" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Unit</label>
                    <select value={stockForm.unit} onChange={e => setStockForm({...stockForm, unit: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none">
                      <option value="Ltrs">Litres (Ltrs)</option>
                      <option value="Kgs">Kilograms (Kgs)</option>
                      <option value="Pcs">Pieces (Pcs)</option>
                      <option value="Bags">Bags</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full bg-[#1a1c4b] text-white font-bold py-3 rounded-xl hover:bg-indigo-900 transition-all text-sm">Add New Item to Inventory</button>
              </form>
            )}

            {/* NEW: Stock Usage Form */}
            {activeTab === 'usage' && (
              <form onSubmit={handleUsageSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Item Used</label>
                  <select required value={usageForm.stock_item_id} onChange={e => setUsageForm({...usageForm, stock_item_id: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none">
                    <option value="">Select Item from Stock...</option>
                    {stockItems.map(s => <option key={s.id} value={s.id}>{s.name} ({s.current_quantity} {s.unit} remaining)</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Quantity Used</label>
                  <input type="number" step="0.01" required value={usageForm.quantity_used} onChange={e => setUsageForm({...usageForm, quantity_used: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="e.g. 2.5" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Date Used</label>
                  <input type="date" required value={usageForm.usage_date} onChange={e => setUsageForm({...usageForm, usage_date: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Notes (Optional)</label>
                  <textarea value={usageForm.notes} onChange={e => setUsageForm({...usageForm, notes: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" rows={2} placeholder="e.g. End of day wash shift"></textarea>
                </div>
                <button type="submit" className="w-full bg-[#1a1c4b] text-white font-bold py-3 rounded-xl hover:bg-indigo-900 transition-all text-sm shadow-md">
                  Record Usage & Deduct
                </button>
              </form>
            )}

            {/* Purchase Form (For restocking existing items) */}
            {activeTab === 'purchases' && (
              <form onSubmit={handlePurchaseSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Restock Existing Item?</label>
                  <select value={purchaseForm.stock_item_id} onChange={e => setPurchaseForm({...purchaseForm, stock_item_id: e.target.value})} className="w-full mt-1 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="">No, this is a one-off purchase</option>
                    {stockItems.map(s => <option key={s.id} value={s.id}>Restock: {s.name} ({s.category})</option>)}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">Selecting an item above automatically adds the quantity to your stock.</p>
                </div>
                
                {!purchaseForm.stock_item_id && (
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Item Name</label>
                    <input type="text" required value={purchaseForm.item_name} onChange={e => setPurchaseForm({...purchaseForm, item_name: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="What did you buy?" />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Qty Bought</label>
                    <input type="number" required value={purchaseForm.quantity} onChange={e => setPurchaseForm({...purchaseForm, quantity: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="0" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Total Cost</label>
                    <input type="number" required value={purchaseForm.total_cost} onChange={e => setPurchaseForm({...purchaseForm, total_cost: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="0.00" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Supplier (Optional)</label>
                  <input type="text" value={purchaseForm.supplier} onChange={e => setPurchaseForm({...purchaseForm, supplier: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" placeholder="e.g. Naivas Supermarket" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
                  <input type="date" required value={purchaseForm.purchase_date} onChange={e => setPurchaseForm({...purchaseForm, purchase_date: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none" />
                </div>
                <button type="submit" className="w-full bg-[#1a1c4b] text-white font-bold py-3 rounded-xl hover:bg-indigo-900 transition-all text-sm">Record Purchase</button>
              </form>
            )}
          </div>

          {/* DATA TABLES (RIGHT COLUMN) - Expands to full width when printing */}
          <div className="lg:col-span-2 print:col-span-3 bg-white rounded-3xl print:rounded-none shadow-sm print:shadow-none border border-slate-100 print:border-none overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-slate-400 font-bold">Loading data...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600 print:text-black">
                  <thead className="bg-slate-50 print:bg-white text-xs uppercase font-black text-slate-500 print:text-black print:border-b-2 print:border-black">
                    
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
                  
                  <tbody className="divide-y divide-slate-100 print:divide-slate-300">
                    
                    {activeTab === 'expenses' && expenses.map(e => (
                      <tr key={e.id} className="hover:bg-slate-50 print:hover:bg-transparent">
                        <td className="p-4 print:py-2 whitespace-nowrap font-medium text-slate-800 print:text-black">{new Date(e.expense_date).toLocaleDateString()}</td>
                        <td className="p-4 print:py-2 capitalize">
                          <span className="bg-indigo-50 text-indigo-700 print:bg-transparent print:text-black px-2.5 py-1 rounded-lg text-xs font-bold">{e.category}</span>
                        </td>
                        <td className="p-4 print:py-2 truncate max-w-[200px]">{e.description || '-'}</td>
                        <td className="p-4 print:py-2 text-right font-black text-slate-800 print:text-black">KES {Number(e.amount).toLocaleString()}</td>
                      </tr>
                    ))}

                    {activeTab === 'stock' && stockItems.map(s => {
                      const isLow = Number(s.current_quantity) < 5;
                      return (
                        <tr key={s.id} className="hover:bg-slate-50 print:hover:bg-transparent">
                          <td className="p-4 print:py-2 font-bold text-slate-800 print:text-black">{s.name}</td>
                          <td className="p-4 print:py-2 text-slate-500 print:text-black">{s.category}</td>
                          <td className="p-4 print:py-2 text-right">
                            <span className={`font-black ${isLow ? 'text-red-500 print:text-black' : 'text-emerald-600 print:text-black'}`}>
                              {s.current_quantity} {s.unit}
                            </span>
                          </td>
                          <td className="p-4 print:py-2 text-center print:hidden">
                            {isLow ? (
                              <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">Low Stock</span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">Healthy</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}

                    {activeTab === 'usage' && usageLogs.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50 print:hover:bg-transparent">
                        <td className="p-4 print:py-2 whitespace-nowrap font-medium text-slate-800 print:text-black">{new Date(u.usage_date).toLocaleDateString()}</td>
                        <td className="p-4 print:py-2 font-bold text-slate-800 print:text-black">{u.stock_item?.name || 'Deleted Item'}</td>
                        <td className="p-4 print:py-2 text-center font-black text-amber-600 print:text-black">-{u.quantity_used} {u.stock_item?.unit}</td>
                        <td className="p-4 print:py-2 text-slate-500 print:text-black truncate max-w-[200px]">{u.notes || '-'}</td>
                      </tr>
                    ))}

                    {activeTab === 'purchases' && purchases.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50 print:hover:bg-transparent">
                        <td className="p-4 print:py-2 whitespace-nowrap font-medium text-slate-800 print:text-black">{new Date(p.purchase_date).toLocaleDateString()}</td>
                        <td className="p-4 print:py-2">
                          <div className="font-bold text-slate-800 print:text-black">{p.item_name}</div>
                          {p.supplier && <div className="text-xs text-slate-400 print:text-black">from {p.supplier}</div>}
                        </td>
                        <td className="p-4 print:py-2 font-medium print:text-black">{p.quantity}</td>
                        <td className="p-4 print:py-2 text-right font-black text-slate-800 print:text-black">KES {Number(p.total_cost).toLocaleString()}</td>
                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}