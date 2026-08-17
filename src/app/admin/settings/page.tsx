'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Moved fetchSettings outside useEffect so we can call it after saving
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
    try {
      const formData = new FormData();
      Object.keys(settings).forEach(key => {
        if (settings[key] !== null && settings[key] !== undefined) {
          formData.append(key, settings[key]);
        }
      });

      await api.post('/admin/settings', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('CMS content updated successfully!');
      
      // Auto-refresh the UI with fresh database data after saving
      await fetchSettings();
      
    } catch (err: any) {
      console.error('Failed to save settings:', err.response?.data || err);
      alert(`Failed to save settings: ${err.response?.data?.message || 'Check console for details.'}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center p-8 text-slate-500">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <span className="font-bold uppercase tracking-widest text-sm">Loading Enterprise CMS...</span>
        </div>
      </div>
    );
  }

  const tabs = [
    { 
      id: 'general', 
      label: 'General & Branding', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
    },
    { 
      id: 'landing', 
      label: 'Landing Page Content', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg> 
    },
    { 
      id: 'promotions', 
      label: 'Banners & Popups', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path></svg> 
    },
    { 
      id: 'whatsapp', 
      label: 'WhatsApp Templates', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg> 
    },
    { 
      id: 'navigation', 
      label: 'Navigation & Links', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg> 
    },
    { 
      id: 'documents', 
      label: 'Documents', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg> 
    },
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

  return (
    <div className="w-full h-full pb-12">

      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Settings CMS</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your storefront, promotions, and automated communications.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-lg transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
        >
          {saving ? (
            <><svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Saving...</>
          ) : 'Save All Changes'}
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col min-h-[70vh]">

        {/* Horizontal Tabs Header */}
        <div className="bg-slate-900 dark:bg-slate-950 rounded-t-xl overflow-x-auto hide-scrollbar border-b border-slate-800">
          <nav className="flex px-2" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap outline-none
                  ${activeTab === tab.id 
                    ? 'border-indigo-500 text-white bg-white/10' 
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 sm:p-8 flex-1">
          <form id="cms-form" onSubmit={handleSave}>

            {/* 1. GENERAL & BRANDING */}
            {activeTab === 'general' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">General Information</h2>
                  <p className="text-sm text-slate-500">Your public-facing business details.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Business Name</label>
                    <input name="business_name" value={settings.business_name || ''} onChange={handleChange} className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Business Reg / KRA PIN</label>
                    <input name="business_reg_no" value={settings.business_reg_no || ''} onChange={handleChange} className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Public Contact Phone</label>
                    <input name="contact_phone" value={settings.contact_phone || ''} onChange={handleChange} className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Public Contact Email</label>
                    <input name="contact_email" value={settings.contact_email || ''} onChange={handleChange} className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Logo Upload (File / URL)</label>
                  <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <input type="file" name="logo_file" onChange={handleFileChange} accept="image/*" className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
                    <span className="text-slate-400 text-sm font-medium">OR</span>
                    <input name="logo_url" value={settings.logo_url || ''} onChange={handleChange} placeholder="Paste Image URL" className="flex-1 border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 2. LANDING PAGE CONTENT (Hero & Media) */}
            {activeTab === 'landing' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">

                {/* Hero Settings */}
                <div>
                  <div className="mb-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Hero Typography</h2>
                    <p className="text-sm text-slate-500">Manage the main headings and description on the landing page.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Pre-heading (Small pill text)</label>
                      <input name="hero_preheading" value={settings.hero_preheading || ''} onChange={handleChange} placeholder="e.g. Boost Your Routine" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Main Heading Line 1 (Dark Text)</label>
                      <input name="hero_heading_1" value={settings.hero_heading_1 || ''} onChange={handleChange} placeholder="e.g. Versatile App For" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Main Heading Line 2 (Highlighted/Underlined Text)</label>
                    <input name="hero_heading_2" value={settings.hero_heading_2 || ''} onChange={handleChange} placeholder="e.g. Smart Laundry" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Hero Description Paragraph</label>
                    <textarea name="hero_description" value={settings.hero_description || ''} onChange={handleChange} rows={3} placeholder="A short description under the headline..." className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>

                {/* Delivery Graphics */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Delivery Infographic Media</h2>
                    <p className="text-sm text-slate-500">Upload an animated GIF or image for the motorbike delivery section.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Upload Delivery Graphic (GIF / PNG)</label>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                      <input 
                        type="file" 
                        name="delivery_gif_file" 
                        onChange={handleFileChange} 
                        accept="image/gif,image/png,image/jpeg,image/webp" 
                        className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" 
                      />
                      <span className="text-slate-400 text-sm font-medium">OR</span>
                      <input 
                        name="delivery_gif" 
                        value={settings.delivery_gif || ''} 
                        onChange={handleChange} 
                        placeholder="Paste Image/GIF URL" 
                        className="flex-1 border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                      />
                    </div>
                  </div>

                  {/* Live Preview Box for Delivery Graphic */}
                  {deliveryPreviewSrc && (
                    <div className="mt-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Delivery Graphic Preview:</p>
                      <div className="overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-950 flex justify-center p-2">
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

            {/* 3. BANNERS & POPUPS */}
            {activeTab === 'promotions' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Promotional Square Popup</h2>
                  <p className="text-sm text-slate-500">This popup triggers automatically after exactly 1 minute. <strong className="text-indigo-600">Please ensure the image you upload is exactly a 1:1 Square (e.g., 500x500 pixels)</strong> for the best display.</p>
                </div>

                <div className="space-y-6 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">

                  {/* Toggle Banner On/Off */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Popup Status</label>
                    <select name="promo_banner_type" value={settings.promo_banner_type || 'none'} onChange={handleChange} className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="none">Disabled (Hidden)</option>
                      <option value="active">Active (Display 1-Minute Popup)</option>
                    </select>
                  </div>

                  {/* Banner File Upload / URL */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Upload Square Graphic (500x500 PNG/JPG/GIF)</label>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                      <input type="file" name="promo_banner_file" onChange={handleFileChange} accept="image/svg+xml,image/gif,image/png,image/jpeg" className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
                      <span className="text-slate-400 text-sm font-medium">OR</span>
                      <input name="promo_banner_image" value={settings.promo_banner_image || ''} onChange={handleChange} placeholder="Paste Image URL" className="flex-1 border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>

                  {/* Click-Through Link */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Popup Click-Through Link (Where clicking the ad directs users)</label>
                    <input name="promo_banner_link" value={settings.promo_banner_link || '/dashboard'} onChange={handleChange} placeholder="e.g. /dashboard or /services" className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>

                  {/* Live Preview Box */}
                  {promoPreviewSrc && (
                    <div className="mt-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Popup Preview (Square Ratio check):</p>
                      <div className="overflow-hidden rounded-lg bg-slate-950 flex justify-center p-2">
                        <img 
                          src={promoPreviewSrc} 
                          alt="Banner Preview" 
                          className="w-48 h-48 object-cover border border-slate-800 shadow-md"
                        />
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* 4. WHATSAPP TEMPLATES */}
            {activeTab === 'whatsapp' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Automated WhatsApp Messages</h2>
                  <p className="text-sm text-slate-500 mt-1">Use variables like <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono text-xs">{'{name}'}</code>, <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono text-xs">{'{order_number}'}</code>, and <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono text-xs">{'{amount}'}</code> to dynamically personalize messages.</p>
                </div>

                <div className="space-y-5">
                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Order Received</label>
                    </div>
                    <textarea name="wa_template_received" value={settings.wa_template_received || 'Hello {name}, we have received your order {order_number}.'} onChange={handleChange} rows={2} className="w-full p-4 text-sm outline-none resize-none bg-white dark:bg-slate-900" />
                  </div>

                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Ready for Collection</label>
                    </div>
                    <textarea name="wa_template_ready" value={settings.wa_template_ready || 'Hello {name}, your laundry {order_number} is ready! Amount due: KES {amount}.'} onChange={handleChange} rows={2} className="w-full p-4 text-sm outline-none resize-none bg-white dark:bg-slate-900" />
                  </div>

                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Payment Received</label>
                    </div>
                    <textarea name="wa_template_paid" value={settings.wa_template_paid || 'Thank you {name}, we have received your payment of KES {amount} for order {order_number}.'} onChange={handleChange} rows={2} className="w-full p-4 text-sm outline-none resize-none bg-white dark:bg-slate-900" />
                  </div>
                </div>
              </div>
            )}

            {/* 5. NAVIGATION */}
            {activeTab === 'navigation' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Navigation & External Links</h2>
                  <p className="text-sm text-slate-500">Configure where your buttons and social media links redirect users.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Header Call-to-Action Link</label>
                    <input name="nav_cta_link" value={settings.nav_cta_link || '/dashboard'} onChange={handleChange} className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Footer Facebook Link</label>
                    <input name="social_facebook" value={settings.social_facebook || ''} onChange={handleChange} placeholder="https://facebook.com/..." className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Footer Instagram Link</label>
                    <input name="social_instagram" value={settings.social_instagram || ''} onChange={handleChange} placeholder="https://instagram.com/..." className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 6. DOCUMENTS */}
            {activeTab === 'documents' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Downloadable Documents</h2>
                  <p className="text-sm text-slate-500">Upload PDFs for pricing, company profiles, and policies.</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Company Profile (PDF)</label>
                    <input type="file" name="company_profile_pdf" onChange={handleFileChange} accept=".pdf" className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Terms & Conditions (PDF)</label>
                    <input type="file" name="terms_conditions_pdf" onChange={handleFileChange} accept=".pdf" className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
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