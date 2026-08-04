'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    hero_headline: '',
    hero_subheadline: '',
    hero_image_url: '',
    promo_banner_text: '',
    promo_button_text: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        // Merge fetched settings with default structure to prevent undefined inputs
        setSettings(prev => ({ ...prev, ...res.data }));
      } catch (err) {
        console.error('Failed to fetch settings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/settings', settings);
      alert('Website content updated successfully!');
    } catch (err) {
      alert('Failed to save settings.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Fixed the syntax error here by wrapping the text in proper HTML tags
  if (loading) {
    return (
      <div className="p-8 text-slate-500 animate-pulse font-medium">
        Loading CMS...
      </div>
    );
  }

  return (
    <div className="max-w-4xl pb-12">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Website CMS</h1>
        <p className="text-sm text-slate-500 mt-1">Update the public website content in real-time.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Hero Section Settings */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 flex items-center justify-center text-sm">1</span>
            Hero Section
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Headline</label>
              <input 
                name="hero_headline" value={settings.hero_headline || ''} onChange={handleChange}
                className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Better Care For Your Clothes"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Sub-headline text</label>
              <textarea 
                name="hero_subheadline" value={settings.hero_subheadline || ''} onChange={handleChange} rows={3}
                className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Background Image URL</label>
              <input 
                name="hero_image_url" value={settings.hero_image_url || ''} onChange={handleChange}
                className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="https://images.unsplash.com/..."
              />
            </div>
          </div>
        </div>

        {/* Promo Banner Settings */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 flex items-center justify-center text-sm">2</span>
            Yellow Promo Banner
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Banner Text</label>
              <input 
                name="promo_banner_text" value={settings.promo_banner_text || ''} onChange={handleChange}
                className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Button Text</label>
              <input 
                name="promo_button_text" value={settings.promo_button_text || ''} onChange={handleChange}
                className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save Action */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-md flex items-center gap-2"
          >
            {saving ? 'Saving...' : 'Save & Publish to Website'}
          </button>
        </div>
      </form>
    </div>
  );
}