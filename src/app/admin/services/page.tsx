'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface PricingRule {
  id: number;
  item_name: string;
  pricing_model: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  description: string;
  turnaround_hours: number;
  pricing_rules: PricingRule[];
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  const [newService, setNewService] = useState({ name: '', description: '', turnaround_hours: 24 });
  const [newPricing, setNewPricing] = useState({ item_name: '', pricing_model: 'per_piece', price: '' });
  const [activeServiceId, setActiveServiceId] = useState<number | null>(null);

  const fetchServices = async () => {
    try {
      const response = await api.get('/admin/services');
      setServices(response.data);
    } catch (err) {
      console.error('Failed to fetch services', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/services', newService);
      setNewService({ name: '', description: '', turnaround_hours: 24 });
      fetchServices();
    } catch (err) {
      alert('Failed to create service. Check console for details.');
    }
  };

  const handleAddPricing = async (e: React.FormEvent, serviceId: number) => {
    e.preventDefault();
    try {
      await api.post(`/admin/services/${serviceId}/pricing`, newPricing);
      setNewPricing({ item_name: '', pricing_model: 'per_piece', price: '' });
      setActiveServiceId(null);
      fetchServices();
    } catch (err) {
      alert('Failed to add pricing rule.');
    }
  };

  if (loading) return <div className="py-10 text-slate-500 dark:text-slate-400 animate-pulse">Loading dashboard elements...</div>;

  const totalRules = services.reduce((acc, s) => acc + (s.pricing_rules?.length || 0), 0);

  return (
    <div className="w-full flex flex-col gap-6">
      
      {/* Metrics Row (Dashboard Feel) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Service Categories</p>
            <p className="text-3xl font-black text-slate-800 dark:text-white mt-1">{services.length}</p>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-indigo-600 dark:text-indigo-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Pricing Rules</p>
            <p className="text-3xl font-black text-slate-800 dark:text-white mt-1">{totalRules}</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
      </div>

      {/* Horizontal Action Bar (Fixes the awkward whitespace) */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Create New Service
        </h2>
        <form onSubmit={handleCreateService} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Service Name</label>
            <input type="text" required className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} placeholder="e.g., Dry Cleaning" />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Description (Optional)</label>
            <input type="text" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} placeholder="Brief description..." />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Turnaround (Hrs)</label>
            <input type="number" required min="1" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" value={newService.turnaround_hours} onChange={e => setNewService({...newService, turnaround_hours: parseInt(e.target.value)})} />
          </div>
          <div className="md:col-span-2">
            <button type="submit" className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
              Save Service
            </button>
          </div>
        </form>
      </div>

      {/* Full-Width Service Data Cards */}
      <div className="space-y-6">
        {services.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-xl p-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">No services added yet. Create one above.</p>
          </div>
        ) : (
          services.map(service => (
            <div key={service.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{service.name}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 rounded-full text-slate-700 dark:text-slate-300 font-medium">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      {service.turnaround_hours}h Turnaround
                    </span>
                    {service.description && <span>• {service.description}</span>}
                  </div>
                </div>
                <button 
                  onClick={() => setActiveServiceId(activeServiceId === service.id ? null : service.id)}
                  className={`mt-4 sm:mt-0 text-sm font-semibold px-4 py-2 rounded-lg transition-colors border ${activeServiceId === service.id ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600' : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20'}`}
                >
                  {activeServiceId === service.id ? 'Close Pricing Rule' : '+ Add Pricing Rule'}
                </button>
              </div>

              {activeServiceId === service.id && (
                <form onSubmit={(e) => handleAddPricing(e, service.id)} className="bg-indigo-50/50 dark:bg-indigo-900/10 p-5 rounded-xl mb-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end border border-indigo-100 dark:border-indigo-500/20">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-bold text-indigo-900 dark:text-indigo-300 mb-1.5 uppercase tracking-wide">Item Name</label>
                    <input type="text" required className="w-full border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 rounded-md p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white" value={newPricing.item_name} onChange={e => setNewPricing({...newPricing, item_name: e.target.value})} placeholder="e.g., Dress Shirt" />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-bold text-indigo-900 dark:text-indigo-300 mb-1.5 uppercase tracking-wide">Pricing Model</label>
                    <select className="w-full border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 rounded-md p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white" value={newPricing.pricing_model} onChange={e => setNewPricing({...newPricing, pricing_model: e.target.value})}>
                      <option value="per_piece">Per Piece</option>
                      <option value="per_kg">Per KG</option>
                      <option value="bulk">Bulk</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-bold text-indigo-900 dark:text-indigo-300 mb-1.5 uppercase tracking-wide">Price (KES)</label>
                    <input type="number" required min="0" step="0.01" className="w-full border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 rounded-md p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white" value={newPricing.price} onChange={e => setNewPricing({...newPricing, price: e.target.value})} placeholder="0.00" />
                  </div>
                  <div className="sm:col-span-1">
                    <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-md text-sm hover:bg-indigo-700 transition-colors">Save Rule</button>
                  </div>
                </form>
              )}

              <div>
                {service.pricing_rules && service.pricing_rules.length > 0 ? (
                  <div className="overflow-x-auto ring-1 ring-slate-200 dark:ring-slate-700 rounded-lg">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                      <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Item</th>
                          <th className="px-4 py-3 font-semibold">Model</th>
                          <th className="px-4 py-3 font-semibold text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {service.pricing_rules.map(rule => (
                          <tr key={rule.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{rule.item_name}</td>
                            <td className="px-4 py-3">
                              <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-600">
                                {rule.pricing_model.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right text-slate-900 dark:text-white font-bold tabular-nums">KES {rule.price}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700 border-dashed">
                    <p className="text-sm text-slate-500 dark:text-slate-400">No pricing rules added yet.</p>
                  </div>
                )}
              </div>
              
            </div>
          ))
        )}
      </div>
    </div>
  );
}