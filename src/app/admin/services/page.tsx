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
  image_url?: string;
  turnaround_time: string; // Upgraded to string for "8hr - 12hr" format
  pricing_rules: PricingRule[];
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [newService, setNewService] = useState<{name: string, description: string, turnaround_time: string, image_file: File | null}>({ 
    name: '', 
    description: '', 
    turnaround_time: '24hr',
    image_file: null 
  });
  
  const [newPricing, setNewPricing] = useState({ item_name: '', pricing_model: 'per_piece', price: '' });
  const [activeServiceId, setActiveServiceId] = useState<number | null>(null);

  // Advanced Action States
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [editingService, setEditingService] = useState<ServiceType & { new_image_file?: File | null } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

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

  // --- SERVICE CRUD HANDLERS ---

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('name', newService.name);
      formData.append('description', newService.description);
      formData.append('turnaround_time', newService.turnaround_time);
      if (newService.image_file) formData.append('image_file', newService.image_file);

      await api.post('/admin/services', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setNewService({ name: '', description: '', turnaround_time: '24hr', image_file: null });
      const fileInput = document.getElementById('service_image') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      fetchServices();
    } catch (err: any) {
      handleApiError(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setIsProcessing(true);

    try {
      const formData = new FormData();
      // Laravel trick: Send POST with _method=PUT to handle multipart form data correctly
      formData.append('_method', 'PUT'); 
      formData.append('name', editingService.name);
      formData.append('description', editingService.description);
      formData.append('turnaround_time', editingService.turnaround_time);
      
      if (editingService.new_image_file) {
        formData.append('image_file', editingService.new_image_file);
      }

      await api.post(`/admin/services/${editingService.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setEditingService(null);
      fetchServices();
    } catch (err: any) {
      handleApiError(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteService = async (id: number) => {
    if (!confirm('Are you sure you want to delete this service and all its pricing rules?')) return;
    try {
      await api.delete(`/admin/services/${id}`);
      setSelectedServices(selectedServices.filter(selectedId => selectedId !== id));
      fetchServices();
    } catch (err: any) {
      alert('Failed to delete service.');
    }
  };

  const handleDuplicateService = async (service: ServiceType) => {
    if (!confirm(`Duplicate ${service.name}?`)) return;
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('name', `Copy of ${service.name}`);
      formData.append('description', service.description);
      formData.append('turnaround_time', service.turnaround_time);
      // Note: Images usually aren't duplicated via frontend files, backend should handle deep copying if needed.
      
      await api.post('/admin/services', formData);
      fetchServices();
    } catch (err) {
      handleApiError(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- BULK ACTION HANDLERS ---
  
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedServices(services.map(s => s.id));
    else setSelectedServices([]);
  };

  const handleSelectOne = (id: number) => {
    if (selectedServices.includes(id)) setSelectedServices(selectedServices.filter(sId => sId !== id));
    else setSelectedServices([...selectedServices, id]);
  };

  const handleBulkDelete = async () => {
    if (selectedServices.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedServices.length} selected services?`)) return;
    
    setIsProcessing(true);
    try {
      await api.post('/admin/services/bulk-delete', { ids: selectedServices });
      setSelectedServices([]);
      fetchServices();
    } catch (err) {
      alert('Failed to delete selected services. Check if bulk-delete endpoint is set up.');
    } finally {
      setIsProcessing(false);
    }
  };

  // --- PRICING HANDLERS ---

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

  const handleDeletePricing = async (serviceId: number, ruleId: number) => {
    if (!confirm('Delete this pricing rule?')) return;
    try {
      await api.delete(`/admin/services/${serviceId}/pricing/${ruleId}`);
      fetchServices();
    } catch (err) {
      alert('Failed to delete pricing rule.');
    }
  };

  const handleApiError = (err: any) => {
    if (err.response?.status === 422 && err.response?.data?.errors) {
      const errorMessages = Object.values(err.response.data.errors).flat().join('\n');
      alert(`Validation Error:\n${errorMessages}`);
    } else {
      alert(err.response?.data?.message || 'Action failed. Please check your connection or console.');
    }
  };

  if (loading) return <div className="py-10 text-slate-500 font-bold flex items-center justify-center gap-3"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div> Loading services...</div>;

  const totalRules = services.reduce((acc, s) => acc + (s.pricing_rules?.length || 0), 0);

  return (
    <div className="w-full flex flex-col gap-6 font-sans pb-12">
      
      {/* Header & Metrics */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Services & Pricing</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Manage your service catalog, pricing models, and turnaround expectations.</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="flex-1 md:flex-none bg-white dark:bg-slate-800 px-6 py-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-[#1a1c4b] dark:text-indigo-400 leading-none">{services.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Categories</span>
          </div>
          <div className="flex-1 md:flex-none bg-white dark:bg-slate-800 px-6 py-3 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-emerald-600 leading-none">{totalRules}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Pricing Rules</span>
          </div>
        </div>
      </div>

      {/* Bulk Actions Bar (Sticky & Animated) */}
      {selectedServices.length > 0 && (
        <div className="sticky top-4 z-40 bg-[#1a1c4b] dark:bg-indigo-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex flex-col sm:flex-row justify-between items-center gap-4 animate-in slide-in-from-top-4">
          <div className="font-bold flex items-center gap-3 text-sm">
            <div className="bg-white/20 p-1.5 rounded-md text-xs">{selectedServices.length}</div>
            Services Selected
          </div>
          <div className="flex w-full sm:w-auto gap-3">
            <button onClick={() => setSelectedServices([])} className="flex-1 sm:flex-none px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors">Cancel</button>
            <button onClick={handleBulkDelete} disabled={isProcessing} className="flex-1 sm:flex-none px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold shadow-md transition-colors flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Create Form */}
      <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700">
        <h2 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2 uppercase tracking-wide">
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Add New Service Category
        </h2>
        
        <form onSubmit={handleCreateService} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 items-start">
          <div className="sm:col-span-1 lg:col-span-3">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Service Name</label>
            <input type="text" required className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white transition-all" value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} placeholder="e.g. Dry Cleaning" />
          </div>
          <div className="sm:col-span-1 lg:col-span-4">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
            <input type="text" className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white transition-all" value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} placeholder="Brief description..." />
          </div>
          <div className="sm:col-span-1 lg:col-span-3">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Turnaround Time</label>
            <input type="text" required className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white transition-all" value={newService.turnaround_time} onChange={e => setNewService({...newService, turnaround_time: e.target.value})} placeholder="e.g. 8hr - 12hr" />
          </div>
          <div className="sm:col-span-1 lg:col-span-2">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Cover Image</label>
            <div className="relative">
              <input 
                type="file" id="service_image" accept="image/*" 
                onChange={e => e.target.files && setNewService({...newService, image_file: e.target.files[0]})} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-bold text-indigo-600 text-center flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap text-ellipsis">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                {newService.image_file ? newService.image_file.name : 'Upload'}
              </div>
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-12 mt-2">
            <button type="submit" disabled={isProcessing} className="w-full bg-[#1a1c4b] dark:bg-indigo-600 text-white font-black tracking-widest uppercase py-4 rounded-xl hover:bg-black transition-all shadow-md disabled:opacity-50 text-sm">
              {isProcessing ? 'Saving...' : 'Save New Service'}
            </button>
          </div>
        </form>
      </div>

      {/* Master List Header */}
      <div className="flex items-center gap-3 mt-4 px-2">
        <input 
          type="checkbox" 
          checked={services.length > 0 && selectedServices.length === services.length}
          onChange={handleSelectAll}
          className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
        />
        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Select All Services</span>
      </div>

      {/* Service List */}
      <div className="space-y-6">
        {services.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 border-dashed rounded-3xl p-16 text-center flex flex-col items-center">
            <svg className="w-12 h-12 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            <h3 className="text-lg font-black text-slate-700 dark:text-slate-300">No Services Found</h3>
            <p className="text-sm text-slate-500 mt-1">Create your first service category above.</p>
          </div>
        ) : (
          services.map(service => (
            <div key={service.id} className={`bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-3xl shadow-sm border transition-all ${selectedServices.includes(service.id) ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200 dark:border-slate-700'}`}>
              
              {/* Service Header Row */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mb-6">
                
                <div className="flex items-start sm:items-center gap-4 w-full md:w-auto">
                  <input 
                    type="checkbox" 
                    checked={selectedServices.includes(service.id)}
                    onChange={() => handleSelectOne(service.id)}
                    className="w-5 h-5 mt-1 sm:mt-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
                  />
                  
                  {service.image_url ? (
                    <img src={service.image_url} alt={service.name} className="w-16 h-16 rounded-2xl object-cover border border-slate-100 dark:border-slate-600 shadow-sm flex-shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-300 flex-shrink-0">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                  )}
                  
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{service.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold text-xs uppercase tracking-wide border border-emerald-100 dark:border-emerald-500/20">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {service.turnaround_time} Turnaround
                      </span>
                      {service.description && <span className="font-medium px-2 hidden sm:inline">• {service.description}</span>}
                    </div>
                    {service.description && <p className="text-xs text-slate-500 mt-2 sm:hidden font-medium">{service.description}</p>}
                  </div>
                </div>
                
                {/* Actions Group */}
                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                  <button onClick={() => setEditingService(service)} className="p-2.5 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 text-slate-600 dark:text-slate-300 rounded-xl transition-colors border border-slate-200 dark:border-slate-600" title="Edit Service">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  </button>
                  <button onClick={() => handleDuplicateService(service)} className="p-2.5 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 text-slate-600 dark:text-slate-300 rounded-xl transition-colors border border-slate-200 dark:border-slate-600" title="Duplicate Service">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                  </button>
                  <button onClick={() => handleDeleteService(service.id)} className="p-2.5 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 text-red-600 dark:text-red-400 rounded-xl transition-colors border border-red-100 dark:border-red-500/20" title="Delete Service">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                  
                  <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>
                  
                  <button 
                    onClick={() => setActiveServiceId(activeServiceId === service.id ? null : service.id)}
                    className={`whitespace-nowrap flex-1 md:flex-none text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all border shadow-sm ${activeServiceId === service.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'}`}
                  >
                    {activeServiceId === service.id ? 'Close Pricing' : '+ Add Pricing'}
                  </button>
                </div>
              </div>

              {/* Add Pricing Form (Expandable) */}
              {activeServiceId === service.id && (
                <form onSubmit={(e) => handleAddPricing(e, service.id)} className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end border border-slate-100 dark:border-slate-700 shadow-inner">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Item / Garment Name</label>
                    <input type="text" required className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" value={newPricing.item_name} onChange={e => setNewPricing({...newPricing, item_name: e.target.value})} placeholder="e.g., Silk Dress" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Pricing Model</label>
                    <select className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" value={newPricing.pricing_model} onChange={e => setNewPricing({...newPricing, pricing_model: e.target.value})}>
                      <option value="per_piece">Per Piece / Item</option>
                      <option value="per_kg">Per Kilogram (KG)</option>
                      <option value="bulk">Bulk Bag</option>
                      <option value="commercial">Commercial Rate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Price (KES)</label>
                    <input type="number" required min="0" step="0.01" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-xl p-3 text-sm font-black text-indigo-600 outline-none focus:ring-2 focus:ring-indigo-500" value={newPricing.price} onChange={e => setNewPricing({...newPricing, price: e.target.value})} placeholder="0.00" />
                  </div>
                  <div>
                    <button type="submit" className="w-full bg-indigo-600 text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md">Add Rule</button>
                  </div>
                </form>
              )}

              {/* Pricing Rules Table */}
              <div className="pl-0 sm:pl-20">
                {service.pricing_rules && service.pricing_rules.length > 0 ? (
                  <div className="overflow-x-auto ring-1 ring-slate-100 dark:ring-slate-700 rounded-xl shadow-sm">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                      <thead className="text-[10px] text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700">
                        <tr>
                          <th className="px-5 py-3.5 font-bold">Item Name</th>
                          <th className="px-5 py-3.5 font-bold">Billing Model</th>
                          <th className="px-5 py-3.5 font-bold text-right">Price (KES)</th>
                          <th className="px-5 py-3.5 font-bold text-center w-16">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50 bg-white dark:bg-slate-900/20">
                        {service.pricing_rules.map(rule => (
                          <tr key={rule.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group">
                            <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-200">{rule.item_name}</td>
                            <td className="px-5 py-3.5">
                              <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                                {rule.pricing_model.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right text-slate-900 dark:text-white font-black tabular-nums">{Number(rule.price).toLocaleString()}</td>
                            <td className="px-5 py-3.5 text-center">
                              <button onClick={() => handleDeletePricing(service.id, rule.id)} className="text-slate-300 hover:text-red-500 transition-colors p-1" title="Delete Rule">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-100 dark:border-slate-700 border-dashed">
                    <p className="text-sm font-bold text-slate-400">No pricing rules added yet.</p>
                  </div>
                )}
              </div>
              
            </div>
          ))
        )}
      </div>

      {/* ================= EDIT SERVICE MODAL ================= */}
      {editingService && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-2xl w-full rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wider">Edit Service</h2>
              <button onClick={() => setEditingService(null)} className="text-slate-400 hover:text-red-500 bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-600 rounded-full p-2 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleUpdateService} className="space-y-5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Service Name</label>
                  <input type="text" required className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" value={editingService.name} onChange={e => setEditingService({...editingService, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                  <textarea className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" rows={3} value={editingService.description} onChange={e => setEditingService({...editingService, description: e.target.value})}></textarea>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Turnaround Time</label>
                  <input type="text" required className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" value={editingService.turnaround_time} onChange={e => setEditingService({...editingService, turnaround_time: e.target.value})} placeholder="e.g. 8hr - 12hr" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Update Cover Image (Optional)</label>
                  <input type="file" accept="image/*" onChange={e => e.target.files && setEditingService({...editingService, new_image_file: e.target.files[0]})} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:uppercase file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-xl p-2" />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setEditingService(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-xl text-sm transition-all">Cancel</button>
                  <button type="submit" disabled={isProcessing} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black tracking-widest uppercase py-3.5 rounded-xl shadow-md transition-all disabled:opacity-50 text-sm">
                    {isProcessing ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}