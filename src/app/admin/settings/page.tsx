'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Settings: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Layout: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Image: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Camera: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
  Message: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Link: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  File: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Save: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 21v-8H7v8M7 3v5h8" strokeLinecap="round" strokeLinejoin="round" />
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

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Notification State for uniform feedback
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      setSettings(res.data || {});
    } catch (err) {
      console.error('Failed to fetch settings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Auto-dismiss notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSettings({ ...settings, [e.target.name]: e.target.files[0] });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotification(null);
    
    try {
      const formData = new FormData();
      Object.keys(settings).forEach(key => {
        const val = settings[key];
        if (val instanceof File) {
          formData.append(key, val);
        } else if (val !== null && val !== undefined) {
          // Explicitly append empty strings so the backend knows the field was cleared
          formData.append(key, String(val)); 
        } else {
          formData.append(key, '');
        }
      });

      await api.post('/admin/settings', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setNotification({ type: 'success', message: 'CMS settings have been successfully updated.' });
      
      // Auto-refresh the UI with fresh database data after saving
      await fetchSettings();
      
    } catch (err: any) {
      console.error('Failed to save settings:', err.response?.data || err);
      // More descriptive error handling for permission issues
      const errorMessage = err.response?.status === 403 
        ? 'Access Denied: Your account role lacks permissions to save settings.' 
        : err.response?.data?.message || 'A network or server error occurred while saving.';
        
      setNotification({ type: 'error', message: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center p-8 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm">Loading CMS Configuration…</span>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'General & Branding', icon: <Icon.Settings className="w-4 h-4" /> },
    { id: 'landing', label: 'Landing Page Content', icon: <Icon.Layout className="w-4 h-4" /> },
    { id: 'about', label: 'About & Gallery', icon: <Icon.Camera className="w-4 h-4" /> },
    { id: 'promotions', label: 'Banners & Popups', icon: <Icon.Image className="w-4 h-4" /> },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: <Icon.Message className="w-4 h-4" /> },
    { id: 'navigation', label: 'Navigation & Links', icon: <Icon.Link className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <Icon.File className="w-4 h-4" /> },
  ];

  // Upgraded Promo Preview Logic
  const promoPreviewSrc = 
    settings.promo_banner_file instanceof File 
      ? URL.createObjectURL(settings.promo_banner_file) 
      : typeof settings.promo_banner_image === 'string' && settings.promo_banner_image 
      ? (settings.promo_banner_image.startsWith('http') 
          ? settings.promo_banner_image 
          : `https://api.freshmarkdrycleaners.co.ke/storage/${settings.promo_banner_image}`)
      : null;

  // Added Delivery GIF Preview Logic
  const deliveryPreviewSrc = 
    settings.delivery_gif_file instanceof File 
      ? URL.createObjectURL(settings.delivery_gif_file) 
      : typeof settings.delivery_gif === 'string' && settings.delivery_gif 
      ? (settings.delivery_gif.startsWith('http') 
          ? settings.delivery_gif 
          : `https://api.freshmarkdrycleaners.co.ke/storage/${settings.delivery_gif}`)
      : null;

  // Reusable input class
  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";
  const fileInputClass = "text-sm file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 dark:file:bg-slate-700 dark:file:text-slate-300 dark:hover:file:bg-slate-600 cursor-pointer transition-colors";

  return (
    <div className="w-full h-full pb-12 bg-[#F4F5F7] dark:bg-slate-900 min-h-screen">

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
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.Settings className="w-5 h-5 text-slate-500" />
            Settings CMS
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Manage storefront details, promotions, and automated communications.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium text-sm py-2.5 px-6 rounded-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap min-w-[140px] disabled:opacity-70"
        >
          {saving ? (
            <><Icon.Spinner className="w-4 h-4" /> Saving...</>
          ) : (
            <><Icon.Save className="w-4 h-4" /> Save Changes</>
          )}
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 flex flex-col min-h-[65vh]">

        {/* Horizontal Tabs Header */}
        <div className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20 overflow-x-auto custom-scrollbar">
          <nav className="flex px-2" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3.5 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap outline-none
                  ${activeTab === tab.id 
                    ? 'border-slate-900 text-slate-900 dark:border-indigo-500 dark:text-white' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-6 flex-1">
          <form id="cms-form" onSubmit={handleSave}>

            {/* 1. GENERAL & BRANDING */}
            {activeTab === 'general' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">General Information</h2>
                  <p className="text-sm text-slate-500 mt-1">Your public-facing business details.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Business Name</label>
                    <input name="business_name" value={settings.business_name ?? ''} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Business Reg / KRA PIN</label>
                    <input name="business_reg_no" value={settings.business_reg_no ?? ''} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Public Contact Phone</label>
                    <input name="contact_phone" value={settings.contact_phone ?? ''} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Public Contact Email</label>
                    <input name="contact_email" value={settings.contact_email ?? ''} onChange={handleChange} className={inputClass} />
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Logo Upload (File / URL)</label>
                  <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <input type="file" name="logo_file" onChange={handleFileChange} accept="image/*" className={fileInputClass} />
                    <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">OR</span>
                    <input name="logo_url" value={settings.logo_url ?? ''} onChange={handleChange} placeholder="Paste Image URL" className={`flex-1 ${inputClass}`} />
                  </div>
                </div>
              </div>
            )}

            {/* 2. LANDING PAGE CONTENT (Hero & Media) */}
            {activeTab === 'landing' && (
              <div className="space-y-6 animate-in fade-in duration-200">

                {/* Hero Settings */}
                <div>
                  <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">Hero Typography</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage the main headings and description on the landing page. Both headings are optional (use either or both). Delete text to leave blank.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Main Heading Line 1 (Dark Text - Optional)</label>
                      <input name="hero_heading_1" value={settings.hero_heading_1 ?? ''} onChange={handleChange} placeholder="e.g. Versatile App For" className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Main Heading Line 2 (Highlighted Text - Optional)</label>
                      <input name="hero_heading_2" value={settings.hero_heading_2 ?? ''} onChange={handleChange} placeholder="e.g. Smart Laundry" className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Hero Description Paragraph</label>
                    <textarea name="hero_description" value={settings.hero_description ?? ''} onChange={handleChange} rows={3} placeholder="A short description under the headline..." className={inputClass} />
                  </div>
                </div>

                {/* Delivery Graphics */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                  <div className="mb-5">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">Delivery Infographic Media</h2>
                    <p className="text-sm text-slate-500 mt-1">Upload an animated GIF or image for the motorbike delivery section.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Upload Delivery Graphic (GIF / PNG)</label>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                      <input 
                        type="file" 
                        name="delivery_gif_file" 
                        onChange={handleFileChange} 
                        accept="image/gif,image/png,image/jpeg,image/webp" 
                        className={fileInputClass}
                      />
                      <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">OR</span>
                      <input 
                        name="delivery_gif" 
                        value={settings.delivery_gif ?? ''} 
                        onChange={handleChange} 
                        placeholder="Paste Image/GIF URL" 
                        className={`flex-1 ${inputClass}`}
                      />
                    </div>
                  </div>

                  {/* Live Preview Box for Delivery Graphic */}
                  {deliveryPreviewSrc && (
                    <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-sm border border-slate-200 dark:border-slate-700">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Delivery Graphic Preview:</p>
                      <div className="overflow-hidden rounded-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex justify-center p-3">
                        <img 
                          src={deliveryPreviewSrc} 
                          alt="Delivery Graphic Preview" 
                          className="h-32 w-auto object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* 2.5 ABOUT PAGE & GALLERY */}
            {activeTab === 'about' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">About Us & Image Gallery</h2>
                  <p className="text-sm text-slate-500 mt-1">Upload up to 4 images to showcase your facility, team, or high-end equipment.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map(num => (
                    <div key={num} className="bg-slate-50/50 dark:bg-slate-900/20 p-5 rounded-sm border border-slate-200 dark:border-slate-700">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase tracking-wider">
                        Gallery Image {num}
                      </label>
                      
                      <div className="flex flex-col gap-3">
                        <input type="file" name={`about_gallery_file_${num}`} onChange={handleFileChange} accept="image/*" className={fileInputClass} />
                        <div className="relative flex py-2 items-center">
                          <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                          <span className="flex-shrink-0 mx-4 text-slate-400 text-[10px] font-semibold uppercase tracking-wider">OR PASTE URL</span>
                          <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                        </div>
                        <input name={`about_gallery_url_${num}`} value={settings[`about_gallery_url_${num}`] ?? ''} onChange={handleChange} placeholder="https://..." className={inputClass} />
                      </div>

                      {/* Active Indicator */}
                      {(settings[`about_gallery_url_${num}`] || settings[`about_gallery_file_${num}`]) && (
                        <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 p-2 rounded-sm border border-emerald-100 dark:border-emerald-800">
                          <Icon.CheckCircle className="w-4 h-4" /> 
                          <span>Image registered in database.</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. BANNERS & POPUPS */}
            {activeTab === 'promotions' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Promotional Square Popup</h2>
                  <p className="text-sm text-slate-500 mt-1">This popup triggers automatically after exactly 1 minute. Ensure the image is a 1:1 Square (e.g., 500x500 pixels).</p>
                </div>

                <div className="space-y-5 bg-slate-50/50 dark:bg-slate-900/20 p-5 rounded-sm border border-slate-200 dark:border-slate-700">

                  {/* Toggle Banner On/Off */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Popup Status</label>
                    <select name="promo_banner_type" value={settings.promo_banner_type ?? 'none'} onChange={handleChange} className={inputClass}>
                      <option value="none">Disabled (Hidden)</option>
                      <option value="active">Active (Display 1-Minute Popup)</option>
                    </select>
                  </div>

                  {/* Banner File Upload / URL */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Upload Square Graphic (500x500 PNG/JPG/GIF)</label>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                      <input type="file" name="promo_banner_file" onChange={handleFileChange} accept="image/svg+xml,image/gif,image/png,image/jpeg" className={fileInputClass} />
                      <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">OR</span>
                      <input name="promo_banner_image" value={settings.promo_banner_image ?? ''} onChange={handleChange} placeholder="Paste Image URL" className={`flex-1 ${inputClass}`} />
                    </div>
                  </div>

                  {/* Click-Through Link */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Popup Click-Through Link (Where clicking the ad directs users)</label>
                    <input name="promo_banner_link" value={settings.promo_banner_link ?? '/dashboard'} onChange={handleChange} placeholder="e.g. /dashboard or /services" className={inputClass} />
                  </div>

                  {/* Live Preview Box */}
                  {promoPreviewSrc && (
                    <div className="mt-5 p-4 bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-700">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Popup Preview (Square Ratio check):</p>
                      <div className="overflow-hidden rounded-sm bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex justify-center p-3">
                        <img 
                          src={promoPreviewSrc} 
                          alt="Banner Preview" 
                          className="w-48 h-48 object-cover border border-slate-200 dark:border-slate-700 shadow-sm rounded-sm"
                        />
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* 4. WHATSAPP TEMPLATES */}
            {activeTab === 'whatsapp' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Automated WhatsApp Messages</h2>
                  <p className="text-sm text-slate-500 mt-1">Use variables like <code className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded-sm font-mono text-xs">{'{name}'}</code>, <code className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded-sm font-mono text-xs">{'{order_number}'}</code>, and <code className="bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded-sm font-mono text-xs">{'{amount}'}</code> to dynamically personalize messages.</p>
                </div>

                <div className="space-y-5">
                  <div className="border border-slate-200 dark:border-slate-700 rounded-sm overflow-hidden focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 transition-all">
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Order Received</label>
                    </div>
                    <textarea name="wa_template_received" value={settings.wa_template_received ?? 'Hello {name}, we have received your order {order_number}.'} onChange={handleChange} rows={2} className="w-full p-4 text-sm font-medium outline-none resize-none bg-white dark:bg-slate-900" />
                  </div>

                  <div className="border border-slate-200 dark:border-slate-700 rounded-sm overflow-hidden focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 transition-all">
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Ready for Collection</label>
                    </div>
                    <textarea name="wa_template_ready" value={settings.wa_template_ready ?? 'Hello {name}, your laundry {order_number} is ready! Amount due: KES {amount}.'} onChange={handleChange} rows={2} className="w-full p-4 text-sm font-medium outline-none resize-none bg-white dark:bg-slate-900" />
                  </div>

                  <div className="border border-slate-200 dark:border-slate-700 rounded-sm overflow-hidden focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400 transition-all">
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Payment Received</label>
                    </div>
                    <textarea name="wa_template_paid" value={settings.wa_template_paid ?? 'Thank you {name}, we have received your payment of KES {amount} for order {order_number}.'} onChange={handleChange} rows={2} className="w-full p-4 text-sm font-medium outline-none resize-none bg-white dark:bg-slate-900" />
                  </div>
                </div>
              </div>
            )}

            {/* 5. NAVIGATION */}
            {activeTab === 'navigation' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Navigation & External Links</h2>
                  <p className="text-sm text-slate-500 mt-1">Configure where your buttons and social media links redirect users.</p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Header Call-to-Action Link</label>
                    <input name="nav_cta_link" value={settings.nav_cta_link ?? '/dashboard'} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Footer Facebook Link</label>
                    <input name="social_facebook" value={settings.social_facebook ?? ''} onChange={handleChange} placeholder="https://facebook.com/..." className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Footer Instagram Link</label>
                    <input name="social_instagram" value={settings.social_instagram ?? ''} onChange={handleChange} placeholder="https://instagram.com/..." className={inputClass} />
                  </div>
                </div>
              </div>
            )}

            {/* 6. DOCUMENTS */}
            {activeTab === 'documents' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="mb-5 pb-4 border-b border-slate-100 dark:border-slate-700/60">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">Downloadable Documents</h2>
                  <p className="text-sm text-slate-500 mt-1">Upload PDFs/Documents for pricing and company profiles.</p>
                </div>

                <div className="space-y-4">
                  
                  {/* Company Profile */}
                  <div className="bg-slate-50/50 dark:bg-slate-900/20 p-5 rounded-sm border border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Company Profile (PDF)</label>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                      <input type="file" name="company_profile_file" onChange={handleFileChange} accept=".pdf,.doc,.docx" className={fileInputClass} />
                      <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">OR</span>
                      <input name="company_profile_url" value={settings.company_profile_url ?? ''} onChange={handleChange} placeholder="Paste Document URL" className={`flex-1 ${inputClass}`} />
                    </div>
                    {settings.company_profile_url && typeof settings.company_profile_url === 'string' && (
                      <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <Icon.CheckCircle className="w-4 h-4" />
                        <span>Currently active: <a href={settings.company_profile_url} target="_blank" rel="noreferrer" className="underline hover:text-emerald-700">View Document</a></span>
                      </div>
                    )}
                  </div>

                  {/* Terms and Conditions */}
                  <div className="bg-slate-50/50 dark:bg-slate-900/20 p-5 rounded-sm border border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Terms and Conditions (PDF)</label>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                      <input type="file" name="terms_document_file" onChange={handleFileChange} accept=".pdf,.doc,.docx" className={fileInputClass} />
                      <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">OR</span>
                      <input name="terms_document_url" value={settings.terms_document_url ?? ''} onChange={handleChange} placeholder="Paste Document URL" className={`flex-1 ${inputClass}`} />
                    </div>
                    {settings.terms_document_url && typeof settings.terms_document_url === 'string' && (
                      <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <Icon.CheckCircle className="w-4 h-4" />
                        <span>Currently active: <a href={settings.terms_document_url} target="_blank" rel="noreferrer" className="underline hover:text-emerald-700">View Document</a></span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

          </form>
        </div>
        
      </div>
    </div>
  );
}