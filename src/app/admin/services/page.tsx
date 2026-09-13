'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Layers: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="2 17 12 22 22 17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="2 12 12 17 22 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Upload: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Image: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  Edit: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Copy: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" strokeLinecap="round" strokeLinejoin="round" />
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
  long_description?: string;
  image_url?: string;
  gallery?: string[];
  turnaround_time: string;
  pricing_rules: PricingRule[];
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [newService, setNewService] = useState<{
    name: string;
    description: string;
    long_description: string;
    turnaround_time: string;
    image_file: File | null;
    gallery_files: FileList | null;
  }>({ 
    name: '', 
    description: '', 
    long_description: '',
    turnaround_time: '24hr',
    image_file: null,
    gallery_files: null
  });
  
  const [newPricing, setNewPricing] = useState({ item_name: '', pricing_model: 'per_piece', price: '' });
  const [activeServiceId, setActiveServiceId] = useState<number | null>(null);

  // Advanced Action States
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [editingService, setEditingService] = useState<ServiceType & { new_image_file?: File | null; new_gallery_files?: FileList | null } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Notification Toast State
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchServices = async () => {
    try {
      const response = await api.get('/admin/services');
      setServices(response.data);
    } catch (err) {
      console.error('Failed to fetch services', err);
      setNotification({ type: 'error', message: 'Failed to fetch services.' });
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
      formData.append('long_description', newService.long_description);
      formData.append('turnaround_time', newService.turnaround_time);
      
      if (newService.image_file) {
        formData.append('image_file', newService.image_file);
      }

      if (newService.gallery_files) {
        for (let i = 0; i < newService.gallery_files.length; i++) {
          formData.append('gallery[]', newService.gallery_files[i]);
        }
      }

      await api.post('/admin/services', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setNewService({ 
        name: '', 
        description: '', 
        long_description: '', 
        turnaround_time: '24hr', 
        image_file: null, 
        gallery_files: null 
      });
      
      const fileInput = document.getElementById('service_image') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      const galleryInput = document.getElementById('service_gallery') as HTMLInputElement;
      if (galleryInput) galleryInput.value = '';
      
      setNotification({ type: 'success', message: 'Service created successfully.' });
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
      
      // 🚨 1. Make sure THIS line is completely DELETED. Do NOT include it.
      // formData.append('_method', 'PUT'); 

      formData.append('name', editingService.name);
      formData.append('description', editingService.description || '');
      formData.append('long_description', editingService.long_description || '');
      formData.append('turnaround_time', editingService.turnaround_time);
      
      if (editingService.new_image_file) {
        formData.append('image_file', editingService.new_image_file);
      }

      if (editingService.new_gallery_files) {
        for (let i = 0; i < editingService.new_gallery_files.length; i++) {
          formData.append('gallery[]', editingService.new_gallery_files[i]);
        }
      }

      // 🚨 2. Make sure this explicitly says api.POST, not api.put!
      await api.post(`/admin/services/${editingService.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setEditingService(null);
      setNotification({ type: 'success', message: 'Service updated successfully.' });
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
      setNotification({ type: 'success', message: 'Service deleted successfully.' });
      fetchServices();
    } catch (err: any) {
      setNotification({ type: 'error', message: 'Failed to delete service.' });
    }
  };

  const handleDuplicateService = async (service: ServiceType) => {
    if (!confirm(`Duplicate ${service.name}?`)) return;
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('name', `Copy of ${service.name}`);
      formData.append('description', service.description || '');
      formData.append('long_description', service.long_description || '');
      formData.append('turnaround_time', service.turnaround_time);
      
      await api.post('/admin/services', formData);
      setNotification({ type: 'success', message: 'Service duplicated successfully.' });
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
      setNotification({ type: 'success', message: 'Selected services deleted successfully.' });
      fetchServices();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to delete selected services.' });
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
      setNotification({ type: 'success', message: 'Pricing rule added successfully.' });
      fetchServices();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to add pricing rule.' });
    }
  };

  const handleDeletePricing = async (serviceId: number, ruleId: number) => {
    if (!confirm('Delete this pricing rule?')) return;
    try {
      await api.delete(`/admin/services/${serviceId}/pricing/${ruleId}`);
      setNotification({ type: 'success', message: 'Pricing rule deleted successfully.' });
      fetchServices();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to delete pricing rule.' });
    }
  };

  const handleApiError = (err: any) => {
    if (err.response?.status === 422 && err.response?.data?.errors) {
      const errorMessages = Object.values(err.response.data.errors).flat().join('\n');
      setNotification({ type: 'error', message: `Validation Error: ${errorMessages}` });
    } else {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Action failed. Please try again.' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center p-8 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm">Loading services…</span>
        </div>
      </div>
    );
  }

  const totalRules = services.reduce((acc, s) => acc + (s.pricing_rules?.length || 0), 0);
  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  return (
    <div className="w-full flex flex-col gap-6 relative bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-24 font-sans">
      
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
            <Icon.Layers className="w-5 h-5 text-slate-500" />
            Services & Pricing Catalog
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Configure service offerings, galleries, turnaround times, and billing rules.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="bg-slate-50 dark:bg-slate-900 px-4 py-2 rounded-sm border border-slate-200 dark:border-slate-700 text-center">
            <span className="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{services.length}</span>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Services</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-900 px-4 py-2 rounded-sm border border-slate-200 dark:border-slate-700 text-center">
            <span className="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{totalRules}</span>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Rules</span>
          </div>
        </div>
      </div>

      {/* Bulk Actions Sticky Pill */}
      {selectedServices.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-slate-800 text-white px-5 py-3 rounded-md shadow-lg flex items-center gap-4 border border-slate-700 animate-in slide-in-from-bottom-6">
          <div className="font-semibold text-xs flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-800 dark:bg-slate-700 border border-slate-600 flex items-center justify-center text-[10px] tabular-nums">{selectedServices.length}</span>
            Selected
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedServices([])} className="px-3 py-1.5 hover:bg-white/10 rounded-sm text-xs font-medium transition-colors text-slate-300">Cancel</button>
            <button onClick={handleBulkDelete} disabled={isProcessing} className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-sm text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5">
              <Icon.Trash className="w-3.5 h-3.5" /> Delete All
            </button>
          </div>
        </div>
      )}

      {/* CREATE SERVICE FORM WIDGET */}
      <div className="bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-slate-700/60">
          <Icon.Plus className="w-5 h-5 text-slate-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Add New Service Category</h2>
        </div>

        <form onSubmit={handleCreateService} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Service Name</label>
            <input type="text" required className={inputClass} value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} placeholder="e.g. Dry Cleaning" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Turnaround Time</label>
            <input type="text" required className={inputClass} value={newService.turnaround_time} onChange={e => setNewService({...newService, turnaround_time: e.target.value})} placeholder="e.g. 24hr" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Cover Image</label>
            <div className="relative">
              <input type="file" id="service_image" accept="image/*" onChange={e => e.target.files && setNewService({...newService, image_file: e.target.files[0]})} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
              <div className={`w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium flex items-center gap-2 truncate ${newService.image_file ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                <Icon.Upload className="w-4 h-4 shrink-0 text-slate-400" />
                <span className="truncate">{newService.image_file ? newService.image_file.name : 'Upload cover image'}</span>
              </div>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Short Description</label>
            <textarea rows={2} className={`${inputClass} resize-none`} value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} placeholder="Brief overview..." />
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Detailed Description</label>
            <textarea rows={2} className={`${inputClass} resize-none`} value={newService.long_description} onChange={e => setNewService({...newService, long_description: e.target.value})} placeholder="Comprehensive details..." />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Gallery Images</label>
            <div className="relative">
              <input type="file" id="service_gallery" multiple accept="image/*" onChange={e => e.target.files && setNewService({...newService, gallery_files: e.target.files})} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
              <div className={`w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium flex items-center gap-2 truncate ${newService.gallery_files ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                <Icon.Image className="w-4 h-4 shrink-0 text-slate-400" />
                <span className="truncate">{newService.gallery_files ? `${newService.gallery_files.length} gallery file(s)` : 'Select multiple gallery photos'}</span>
              </div>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-3 pt-2">
            <button type="submit" disabled={isProcessing} className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-sm transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50">
              {isProcessing && <Icon.Spinner className="w-4 h-4" />} Save Service Category
            </button>
          </div>
        </form>
      </div>

      {/* SERVICE LIST SECTION */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 px-1">
          <input type="checkbox" checked={services.length > 0 && selectedServices.length === services.length} onChange={handleSelectAll} className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select All Catalog Items</span>
        </div>

        {services.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md p-12 text-center flex flex-col items-center">
            <Icon.Layers className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No Services Found</h3>
            <p className="text-xs text-slate-500 mt-1">Use the form above to add your first service category.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map(service => (
              <div key={service.id} className={`bg-white dark:bg-slate-800 rounded-md border transition-all duration-200 overflow-hidden ${selectedServices.includes(service.id) ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200 dark:border-slate-700'}`}>
                
                <div className="flex flex-col md:flex-row items-stretch">
                  
                  {/* Service Cover Image */}
                  <div className="w-full md:w-56 shrink-0 h-40 md:h-auto bg-slate-100 dark:bg-slate-900 relative">
                    <img src={service.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} alt={service.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3">
                      <input type="checkbox" checked={selectedServices.includes(service.id)} onChange={() => handleSelectOne(service.id)} className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shadow-sm" />
                    </div>
                  </div>

                  {/* Service Info & Controls */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{service.name}</h3>
                        <span className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider w-fit">
                          {service.turnaround_time} Turnaround
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{service.description || 'Premium garment care service.'}</p>
                      
                      {/* Gallery Preview Indicator */}
                      {service.gallery && service.gallery.length > 0 && (
                        <div className="flex items-center gap-2 mb-4">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Gallery:</span>
                          <div className="flex gap-1.5 overflow-x-auto">
                            {service.gallery.map((imgUrl, gIdx) => (
                              <img key={gIdx} src={imgUrl} alt="Gallery thumb" className="w-8 h-8 rounded-sm object-cover border border-slate-200 dark:border-slate-700 shadow-sm" />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100 dark:border-slate-700/60">
                      <button onClick={() => setEditingService(service)} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-sm text-xs font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
                        <Icon.Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDuplicateService(service)} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-sm text-xs font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
                        <Icon.Copy className="w-3.5 h-3.5" /> Duplicate
                      </button>
                      <button onClick={() => handleDeleteService(service.id)} className="bg-white border border-red-200 text-red-600 hover:bg-red-50 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors flex items-center gap-1.5">
                        <Icon.Trash className="w-3.5 h-3.5" /> Delete
                      </button>
                      
                      <div className="flex-1"></div>

                      <button 
                        onClick={() => setActiveServiceId(activeServiceId === service.id ? null : service.id)}
                        className={`px-3.5 py-1.5 font-semibold text-xs rounded-sm transition-colors border shadow-sm ${
                          activeServiceId === service.id 
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600' 
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200'
                        }`}
                      >
                        {activeServiceId === service.id ? 'Hide Pricing Rules' : '+ Add Pricing Rule'}
                      </button>
                    </div>

                    {/* PRICING RULES DRAWER */}
                    {activeServiceId === service.id && (
                      <div className="mt-5 pt-5 border-t border-dashed border-slate-200 dark:border-slate-700 animate-in fade-in">
                        
                        <form onSubmit={(e) => handleAddPricing(e, service.id)} className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-sm mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end border border-slate-200 dark:border-slate-700">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Item / Garment Name</label>
                            <input type="text" required className={inputClass} value={newPricing.item_name} onChange={e => setNewPricing({...newPricing, item_name: e.target.value})} placeholder="e.g. Silk Dress" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Pricing Model</label>
                            <select className={inputClass} value={newPricing.pricing_model} onChange={e => setNewPricing({...newPricing, pricing_model: e.target.value})}>
                              <option value="per_piece">Per Piece / Item</option>
                              <option value="per_pair">Per Pair</option>
                              <option value="per_ft">Per Sq. Ft. (Carpet Size)</option>
                              <option value="per_kg">Per Kilogram (KG)</option>
                              <option value="bulk">Bulk Bag</option>
                              <option value="commercial">Commercial Rate</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Price (KES)</label>
                            <input type="number" required min="0" step="0.01" className={inputClass} value={newPricing.price} onChange={e => setNewPricing({...newPricing, price: e.target.value})} placeholder="0.00" />
                          </div>
                          <div>
                            <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 text-white font-medium h-[41px] rounded-sm text-xs transition-colors shadow-sm">Save Rule</button>
                          </div>
                        </form>

                        {service.pricing_rules && service.pricing_rules.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {service.pricing_rules.map(rule => (
                              <div key={rule.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-sm p-3.5 flex items-center justify-between shadow-sm">
                                <div>
                                  <h4 className="font-semibold text-xs text-slate-900 dark:text-white">{rule.item_name}</h4>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 rounded-sm text-[9px] font-semibold uppercase tracking-wider">
                                      {rule.pricing_model.replace('_', ' ')}
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-white text-xs tabular-nums">KES {Number(rule.price).toLocaleString()}</span>
                                  </div>
                                </div>
                                <button onClick={() => handleDeletePricing(service.id, rule.id)} className="w-7 h-7 rounded-sm bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:bg-slate-800 dark:hover:bg-red-500/10 flex items-center justify-center transition-colors">
                                  <Icon.X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 bg-slate-50 dark:bg-slate-900/40 rounded-sm border border-slate-200 dark:border-slate-700">
                            <p className="text-xs font-medium text-slate-500">No pricing rules established for this service yet.</p>
                          </div>
                        )}
                      </div>
                    )}

                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EDIT SERVICE MODAL */}
      {editingService && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 max-w-xl w-full rounded-md border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Modify Service Category</h2>
              <button onClick={() => setEditingService(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-1">
              <form onSubmit={handleUpdateService} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Service Name</label>
                  <input type="text" required className={inputClass} value={editingService.name} onChange={e => setEditingService({...editingService, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Short Description</label>
                  <textarea className={`${inputClass} resize-none`} rows={2} value={editingService.description || ''} onChange={e => setEditingService({...editingService, description: e.target.value})}></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Detailed Description</label>
                  <textarea className={`${inputClass} resize-none`} rows={3} value={editingService.long_description || ''} onChange={e => setEditingService({...editingService, long_description: e.target.value})}></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Turnaround Time</label>
                  <input type="text" required className={inputClass} value={editingService.turnaround_time} onChange={e => setEditingService({...editingService, turnaround_time: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Replace Cover Image (Optional)</label>
                  <input type="file" accept="image/*" onChange={e => e.target.files && setEditingService({...editingService, new_image_file: e.target.files[0]})} className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-3 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-700 file:text-slate-700 dark:file:text-slate-200 cursor-pointer border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-sm p-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Add Gallery Images (Optional)</label>
                  <input type="file" multiple accept="image/*" onChange={e => e.target.files && setEditingService({...editingService, new_gallery_files: e.target.files})} className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-3 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-700 file:text-slate-700 dark:file:text-slate-200 cursor-pointer border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-sm p-2" />
                </div>
                <div className="pt-4 flex gap-3 border-t border-slate-100 dark:border-slate-700">
                  <button type="button" onClick={() => setEditingService(null)} className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-sm text-sm hover:bg-slate-50 transition-colors">Cancel</button>
                  <button type="submit" disabled={isProcessing} className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-sm transition-colors shadow-sm disabled:opacity-50">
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