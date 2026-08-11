'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function OperationsDashboard() {
  const [activeTab, setActiveTab] = useState<'expenses' | 'stock' | 'purchases'>('expenses');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Data States
  const [expenses, setExpenses] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);

  // Form States
  const [expenseForm, setExpenseForm] = useState({ category: 'water bill', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '' });
  const [stockForm, setStockForm] = useState({ name: '', category: 'Detergent', current_quantity: '', unit: 'Ltrs' });
  const [purchaseForm, setPurchaseForm] = useState({ stock_item_id: '', item_name: '', quantity: '', total_cost: '', purchase_date: new Date().toISOString().split('T')[0], supplier: '' });

  // Categories
  const expenseCategories = ['water bill', 'electricity bill', 'rent', 'repairs & equipment maintenance', 'expertise consultation', 'meals', 'transport', 'airtime', 'stationery', 'marketing', 'equipment replacement', 'internet', 'licences and permits', 'premises maintenance and service', 'packaging', 'accounting', 'labour'];
  const stockCategories = ['Detergent', 'Softener', 'Rust remover', 'Stain remover', 'Hydrogen peroxide', 'Packaging', 'Other'];

  useEffect(() => {
    fetchData(activeTab);
  }, [activeTab]);

  const fetchData = async (tab: string) => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'expenses') {
        const res = await api.get('/admin/expenses');
        setExpenses(res.data);
      } else if (tab === 'stock') {
        const res = await api.get('/admin/stock');
        setStockItems(res.data);
      } else if (tab === 'purchases') {
        const res = await api.get('/admin/purchases');
        setPurchases(res.data);
      }
    } catch (err: any) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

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
    } catch (err) {
      setError('Failed to add purchase');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-black text-[#1a1c4b] mb-6">Operations & Finance</h1>
        
        {error && <div className="bg-red-50 text-red-600 p-3 mb-4 rounded-xl text-sm font-bold">{error}</div>}

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
          {['expenses', 'stock', 'purchases'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 rounded-xl font-bold text-sm capitalize transition-all whitespace-nowrap ${activeTab === tab ? 'bg-[#1a1c4b] text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* FORM SECTION (LEFT COLUMN) */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-fit">
            <h2 className="text-xl font-black text-[#1a1c4b] mb-4 capitalize">Add {activeTab}</h2>
            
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

            {/* Stock Form */}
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
                <button type="submit" className="w-full bg-[#1a1c4b] text-white font-bold py-3 rounded-xl hover:bg-indigo-900 transition-all text-sm">Add to Inventory</button>
              </form>
            )}

            {/* Purchase Form */}
            {activeTab === 'purchases' && (
              <form onSubmit={handlePurchaseSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Link to Stock Item (Optional)</label>
                  <select value={purchaseForm.stock_item_id} onChange={e => setPurchaseForm({...purchaseForm, stock_item_id: e.target.value})} className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none">
                    <option value="">One-off purchase (Do not track)</option>
                    {stockItems.map(s => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}
                  </select>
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

          {/* DATA TABLES (RIGHT COLUMN) */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-slate-400 font-bold">Loading data...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-xs uppercase font-black text-slate-500">
                    {activeTab === 'expenses' && (
                      <tr>
                        <th className="p-4">Date</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Description</th>
                        <th className="p-4 text-right">Amount</th>
                      </tr>
                    )}
                    {activeTab === 'stock' && (
                      <tr>
                        <th className="p-4">Item Name</th>
                        <th className="p-4">Category</th>
                        <th className="p-4 text-right">Current Stock</th>
                      </tr>
                    )}
                    {activeTab === 'purchases' && (
                      <tr>
                        <th className="p-4">Date</th>
                        <th className="p-4">Item (Supplier)</th>
                        <th className="p-4">Qty</th>
                        <th className="p-4 text-right">Cost</th>
                      </tr>
                    )}
                  </thead>
                  
                  <tbody className="divide-y divide-slate-100">
                    {activeTab === 'expenses' && expenses.map(e => (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="p-4 whitespace-nowrap font-medium text-slate-800">{new Date(e.expense_date).toLocaleDateString()}</td>
                        <td className="p-4 capitalize">
                          <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-xs font-bold">{e.category}</span>
                        </td>
                        <td className="p-4 truncate max-w-[200px]">{e.description || '-'}</td>
                        <td className="p-4 text-right font-black text-slate-800">KES {Number(e.amount).toLocaleString()}</td>
                      </tr>
                    ))}

                    {activeTab === 'stock' && stockItems.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="p-4 font-bold text-slate-800">{s.name}</td>
                        <td className="p-4 text-slate-500">{s.category}</td>
                        <td className="p-4 text-right">
                          <span className={`font-black ${Number(s.current_quantity) < 5 ? 'text-red-500' : 'text-emerald-600'}`}>
                            {s.current_quantity} {s.unit}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {activeTab === 'purchases' && purchases.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="p-4 whitespace-nowrap font-medium text-slate-800">{new Date(p.purchase_date).toLocaleDateString()}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{p.item_name}</div>
                          {p.supplier && <div className="text-xs text-slate-400">from {p.supplier}</div>}
                        </td>
                        <td className="p-4 font-medium">{p.quantity}</td>
                        <td className="p-4 text-right font-black text-slate-800">KES {Number(p.total_cost).toLocaleString()}</td>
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