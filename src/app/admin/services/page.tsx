'use client';

import { useState, useEffect } from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import api from '@/lib/api';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

// Reusing the Dynamic Icon Helper to match the landing page
const getServiceIcon = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('iron')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 8V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 4V11"></path></svg>;
  if (lowerName.includes('duvet') || lowerName.includes('bed')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12V8H6a2 2 0 00-2 2v2m16 0v5M4 12v5m16 0H4m16 0v2M4 17v2m4-2v-4m8 4v-4"></path></svg>;
  if (lowerName.includes('carpet')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>;
  if (lowerName.includes('dry clean')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>;
  return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>;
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

  // Form States (Expanded with long_description and gallery files)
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
      
      // Reset inputs
      const fileInput = document.getElementById('service_image') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      const galleryInput = document.getElementById('service_gallery') as HTMLInputElement;
      if (galleryInput) galleryInput.value = '';
      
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
      formData.append('_method', 'PUT'); 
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
      formData.append('description', service.description || '');
      formData.append('long_description', service.long_description || '');
      formData.append('turnaround_time', service.turnaround_time);
      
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
      alert('Failed to delete selected services.');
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

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-[#FAFBFF] ${jakarta.className}`}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-[3px] border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-[10px] tracking-widest uppercase">Loading Services...</p>
        </div>
      </div>
    );
  }

  const totalRules = services.reduce((acc, s) => acc + (s.pricing_rules?.length || 0), 0);

  return (
    <div className={`w-full min-h-screen bg-[#FAFBFF] overflow-x-hidden ${jakarta.className} pb-24`}>
      
      {/* 1. PREMIUM HEADER SECTION */}
      <div className="bg-[#0a0c27] pt-16 pb-36 px-5 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] max-w-[500px] bg-orange-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[30vw] h-[30vw] max-w-[400px] bg-indigo-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

        <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <span className="text-orange-400 font-bold text-[11px] uppercase tracking-widest mb-2 block">Catalog Management</span>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-2">Services & Pricing</h1>
            <p className="text-slate-400 text-sm">Configure your service offerings, galleries, turnaround expectations, and billing models.</p>
          </div>
          
          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white/5 backdrop-blur-md px-8 py-4 rounded-[1.5rem] border border-white/10 flex flex-col items-center justify-center shadow-xl">
              <span className="text-3xl font-black text-white leading-none">{services.length}</span>
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest mt-2">Categories</span>
            </div>
            <div className="flex-1 md:flex-none bg-white/5 backdrop-blur-md px-8 py-4 rounded-[1.5rem] border border-white/10 flex flex-col items-center justify-center shadow-xl">
              <span className="text-3xl font-black text-white leading-none">{totalRules}</span>
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest mt-2">Pricing Rules</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Actions Sticky Pill */}
      {selectedServices.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1a1c4b] text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-6 border border-indigo-900/50 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="font-black text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-[11px]">{selectedServices.length}</span>
            Selected
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelectedServices([])} className="px-4 py-2 hover:bg-white/10 rounded-full text-xs font-bold transition-colors uppercase tracking-wider text-slate-300">Cancel</button>
            <button onClick={handleBulkDelete} disabled={isProcessing} className="px-5 py-2 bg-red-500 hover:bg-red-400 text-white rounded-full text-xs font-black shadow-md transition-all uppercase tracking-wider flex items-center gap-2">
              Delete All
            </button>
          </div>
        </div>
      )}

      {/* 2. THE "HANGING WIDGET" CREATE FORM */}
      <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 -mt-24 mb-16">
        <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(26,28,75,0.06)] p-6 lg:p-8 border border-slate-100 relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-400 to-amber-300"></div>
          
          <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-5">
            <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
            </div>
            <div>
              <h2 className="text-xl font-black text-[#1a1c4b] leading-tight">Add New Service</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Expand your catalog with rich details & galleries</p>
            </div>
          </div>

          <form onSubmit={handleCreateService} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 items-end">
            
            <div className="sm:col-span-1 lg:col-span-4">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Service Name</label>
              <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-[52px] text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-slate-800 transition-all shadow-sm" value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} placeholder="e.g. Dry Cleaning" />
            </div>

            <div className="sm:col-span-1 lg:col-span-4">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Turnaround Time</label>
              <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-[52px] text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-slate-800 transition-all shadow-sm" value={newService.turnaround_time} onChange={e => setNewService({...newService, turnaround_time: e.target.value})} placeholder="e.g. 8hr - 12hr" />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Cover Image</label>
              <div className="relative">
                <input type="file" id="service_image" accept="image/*" onChange={e => e.target.files && setNewService({...newService, image_file: e.target.files[0]})} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                <div className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 h-[52px] text-sm font-bold text-[#1a1c4b] flex items-center justify-center gap-2 shadow-sm truncate">
                  <svg className="w-4 h-4 text-orange-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                  {newService.image_file ? newService.image_file.name : 'Upload Cover Image'}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-6">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Short Description (Cards & Summaries)</label>
              <textarea rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-slate-800 transition-all shadow-sm resize-none" value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} placeholder="Brief overview..." />
            </div>

            <div className="sm:col-span-2 lg:col-span-6">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Detailed Description (Dedicated Service Page)</label>
              <textarea rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-slate-800 transition-all shadow-sm resize-none" value={newService.long_description} onChange={e => setNewService({...newService, long_description: e.target.value})} placeholder="Comprehensive details regarding fabric protection, stain removal, etc..." />
            </div>

            <div className="sm:col-span-2 lg:col-span-12 relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Gallery Images (Multiple Select)</label>
              <div className="relative">
                <input type="file" id="service_gallery" multiple accept="image/*" onChange={e => e.target.files && setNewService({...newService, gallery_files: e.target.files})} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                <div className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 h-[52px] text-sm font-bold text-[#1a1c4b] flex items-center justify-center gap-2 shadow-sm truncate">
                  <svg className="w-4 h-4 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  {newService.gallery_files ? `${newService.gallery_files.length} gallery image(s) selected` : 'Select Multiple Gallery Photos'}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-12 mt-2">
              <button type="submit" disabled={isProcessing} className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black tracking-widest uppercase h-[52px] rounded-xl shadow-lg transition-all hover:-translate-y-0.5 disabled:opacity-50 text-sm">
                {isProcessing ? 'Saving Service...' : 'Confirm & Save Service'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 3. SERVICE LIST */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="flex items-center gap-3 mb-8 ml-2">
          <input type="checkbox" checked={services.length > 0 && selectedServices.length === services.length} onChange={handleSelectAll} className="w-5 h-5 rounded border-slate-300 text-orange-500 focus:ring-orange-500 cursor-pointer" />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select All Catalog Items</span>
        </div>

        {services.length === 0 ? (
          <div className="bg-white border-2 border-slate-200 border-dashed rounded-[2rem] p-20 text-center flex flex-col items-center shadow-sm">
            <svg className="w-16 h-16 text-slate-200 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            <h3 className="text-xl font-black text-[#1a1c4b]">No Services Found</h3>
            <p className="text-sm text-slate-500 mt-2 font-medium">Use the widget above to construct your catalog.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {services.map(service => (
              <div key={service.id} className={`group flex flex-col md:flex-row relative bg-white rounded-[1.5rem] shadow-[0_15px_40px_rgb(0,0,0,0.04)] border transition-all duration-300 ${selectedServices.includes(service.id) ? 'border-orange-400 ring-2 ring-orange-100 scale-[1.01]' : 'border-slate-100 hover:border-slate-200 hover:-translate-y-1'}`}>
                
                <div className="absolute -top-5 -left-5 sm:top-6 sm:-left-6 w-14 h-14 bg-orange-500 rounded-[1rem] flex items-center justify-center text-white border-4 border-[#FAFBFF] shadow-lg z-10">
                  {getServiceIcon(service.name)}
                </div>

                <div className="absolute top-6 right-6 z-10">
                  <input type="checkbox" checked={selectedServices.includes(service.id)} onChange={() => handleSelectOne(service.id)} className="w-6 h-6 rounded-md border-slate-300 text-orange-500 focus:ring-orange-500 cursor-pointer shadow-sm" />
                </div>

                <div className="w-full md:w-64 shrink-0 h-48 md:h-auto overflow-hidden rounded-t-[1.5rem] md:rounded-l-[1.5rem] md:rounded-tr-none bg-slate-100">
                  <img src={service.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} alt={service.name} className="w-full h-full object-cover" />
                </div>

                <div className="p-6 sm:p-8 flex-1 flex flex-col">
                  
                  <div className="mb-6 pr-8">
                    <span className="inline-block bg-orange-50 text-orange-600 border border-orange-100 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-md mb-3">
                      {service.turnaround_time} Turnaround
                    </span>
                    <h3 className="text-2xl font-black text-[#1a1c4b] tracking-tight leading-none mb-3">{service.name}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed max-w-2xl">{service.description || 'Premium garment care engineered for the perfect finish.'}</p>
                    
                    {/* Gallery Preview Indicator */}
                    {service.gallery && service.gallery.length > 0 && (
                      <div className="flex items-center gap-2 mt-4">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gallery:</span>
                        <div className="flex gap-1.5 overflow-x-auto">
                          {service.gallery.map((imgUrl, gIdx) => (
                            <img key={gIdx} src={imgUrl} alt="Gallery thumb" className="w-8 h-8 rounded-lg object-cover border border-slate-200 shadow-sm" />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-auto pt-6 border-t border-slate-100">
                    <button onClick={() => setEditingService(service)} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-[#1a1c4b] font-bold text-xs rounded-xl transition-colors border border-slate-200 flex items-center gap-2">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      Edit
                    </button>
                    <button onClick={() => handleDuplicateService(service)} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-[#1a1c4b] font-bold text-xs rounded-xl transition-colors border border-slate-200 flex items-center gap-2">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                      Duplicate
                    </button>
                    <button onClick={() => handleDeleteService(service.id)} className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl transition-colors border border-red-100 flex items-center gap-2">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      Delete
                    </button>
                    
                    <div className="flex-1 min-w-[20px]"></div>

                    <button 
                      onClick={() => setActiveServiceId(activeServiceId === service.id ? null : service.id)}
                      className={`px-5 py-2.5 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-sm border ${activeServiceId === service.id ? 'bg-[#1a1c4b] text-white border-[#1a1c4b]' : 'bg-white text-orange-500 border-orange-200 hover:bg-orange-50'}`}
                    >
                      {activeServiceId === service.id ? 'Hide Rules' : '+ Pricing Rules'}
                    </button>
                  </div>

                  {/* 4. PRICING RULES DRAWER */}
                  {activeServiceId === service.id && (
                    <div className="mt-8 pt-8 border-t-2 border-dashed border-slate-100 animate-in slide-in-from-top-4 fade-in">
                      
                      <form onSubmit={(e) => handleAddPricing(e, service.id)} className="bg-slate-50 p-5 rounded-[1.25rem] mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end border border-slate-100 shadow-inner">
                        <div>
                          <label className="block text-[9px] font-black text-slate-400 mb-1.5 uppercase tracking-widest">Item / Garment Name</label>
                          <input type="text" required className="w-full border border-slate-200 bg-white rounded-xl px-4 h-[44px] text-sm font-bold outline-none focus:ring-2 focus:ring-orange-500" value={newPricing.item_name} onChange={e => setNewPricing({...newPricing, item_name: e.target.value})} placeholder="e.g., Silk Dress" />
                        </div>
                        <div>
                          <label className="block text-[9px] font-black text-slate-400 mb-1.5 uppercase tracking-widest">Pricing Model</label>
                          <select className="w-full border border-slate-200 bg-white rounded-xl px-4 h-[44px] text-sm font-bold outline-none focus:ring-2 focus:ring-orange-500 appearance-none" value={newPricing.pricing_model} onChange={e => setNewPricing({...newPricing, pricing_model: e.target.value})}>
                            <option value="per_piece">Per Piece / Item</option>
                            <option value="per_kg">Per Kilogram (KG)</option>
                            <option value="bulk">Bulk Bag</option>
                            <option value="commercial">Commercial Rate</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] font-black text-slate-400 mb-1.5 uppercase tracking-widest">Price (KES)</label>
                          <input type="number" required min="0" step="0.01" className="w-full border border-slate-200 bg-white rounded-xl px-4 h-[44px] text-sm font-black text-[#1a1c4b] outline-none focus:ring-2 focus:ring-orange-500" value={newPricing.price} onChange={e => setNewPricing({...newPricing, price: e.target.value})} placeholder="0.00" />
                        </div>
                        <div>
                          <button type="submit" className="w-full bg-orange-500 text-white font-black h-[44px] rounded-xl text-[10px] uppercase tracking-widest hover:bg-orange-400 transition-all shadow-md">Add Rule</button>
                        </div>
                      </form>

                      {service.pricing_rules && service.pricing_rules.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {service.pricing_rules.map(rule => (
                            <div key={rule.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between group hover:border-slate-300 transition-colors shadow-sm">
                              <div>
                                <h4 className="font-bold text-sm text-[#1a1c4b]">{rule.item_name}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest">
                                    {rule.pricing_model.replace('_', ' ')}
                                  </span>
                                  <span className="font-black text-orange-500 text-xs tabular-nums">KES {Number(rule.price).toLocaleString()}</span>
                                </div>
                              </div>
                              <button onClick={() => handleDeletePricing(service.id, rule.id)} className="w-8 h-8 rounded-full bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 bg-slate-50 rounded-[1.25rem] border border-slate-100 border-dashed">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No pricing rules established.</p>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. EDIT SERVICE MODAL */}
      {editingService && (
        <div className="fixed inset-0 bg-[#0a0c27]/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white max-w-2xl w-full rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
            
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-black text-[#1a1c4b] uppercase tracking-wider">Modify Service & Gallery</h2>
              <button onClick={() => setEditingService(null)} className="text-slate-400 hover:text-[#1a1c4b] bg-white shadow-sm border border-slate-200 rounded-full p-2 transition-all hover:rotate-90">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="p-8 overflow-y-auto hide-scrollbar">
              <form onSubmit={handleUpdateService} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Service Name</label>
                  <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-[52px] text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-[#1a1c4b]" value={editingService.name} onChange={e => setEditingService({...editingService, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Short Description</label>
                  <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-slate-600 resize-none" rows={3} value={editingService.description || ''} onChange={e => setEditingService({...editingService, description: e.target.value})}></textarea>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Detailed Description (For Dedicated Page)</label>
                  <textarea className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-slate-600 resize-none" rows={4} value={editingService.long_description || ''} onChange={e => setEditingService({...editingService, long_description: e.target.value})}></textarea>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Turnaround Time</label>
                  <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-[52px] text-sm font-bold focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-[#1a1c4b]" value={editingService.turnaround_time} onChange={e => setEditingService({...editingService, turnaround_time: e.target.value})} placeholder="e.g. 8hr - 12hr" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Replace Cover Image (Optional)</label>
                  <input type="file" accept="image/*" onChange={e => e.target.files && setEditingService({...editingService, new_image_file: e.target.files[0]})} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-black file:uppercase file:tracking-widest file:bg-orange-50 file:text-orange-600 hover:file:bg-orange-100 cursor-pointer border border-slate-200 bg-slate-50 rounded-xl p-3" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Add More Gallery Images (Optional)</label>
                  <input type="file" multiple accept="image/*" onChange={e => e.target.files && setEditingService({...editingService, new_gallery_files: e.target.files})} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-black file:uppercase file:tracking-widest file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 bg-slate-50 rounded-xl p-3" />
                </div>
                <div className="pt-6 flex gap-3 border-t border-slate-100">
                  <button type="button" onClick={() => setEditingService(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold uppercase tracking-wider text-xs h-[52px] rounded-xl transition-all">Cancel</button>
                  <button type="submit" disabled={isProcessing} className="flex-1 bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black uppercase tracking-widest text-xs h-[52px] rounded-xl shadow-lg transition-all disabled:opacity-50">
                    {isProcessing ? 'Updating...' : 'Save Changes'}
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