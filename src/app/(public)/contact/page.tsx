'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function ContactPage() {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);

  // Simple form state for the UI
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/settings');
        setSettings(response.data || {});
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate a network request for the UI
    setTimeout(() => {
      alert('Message sent successfully! Our team will get back to you shortly.');
      setFormData({ name: '', email: '', message: '' });
      setIsSubmitting(false);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Contact Details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full font-sans text-slate-800 bg-slate-50 min-h-screen pb-24">
      
      {/* =========================================
          1. HEADER SECTION
      ========================================= */}
      <section className="bg-[#1a1c4b] pt-20 pb-32 px-4 text-center">
        <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-white/90 text-xs font-bold uppercase tracking-wider mb-6 border border-white/20">
          Get In Touch
        </span>
        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">Contact Us</h1>
        <p className="text-indigo-100 max-w-2xl mx-auto text-lg leading-relaxed">
          Have a question about our services or need help with an order? We are always here to help.
        </p>
      </section>

      {/* =========================================
          2. MAIN CONTENT (Overlap Layout)
      ========================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-16 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col lg:flex-row">
          
          {/* LEFT: Contact Details & Form */}
          <div className="w-full lg:w-5/12 p-8 lg:p-12 bg-white flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-black text-[#1a1c4b] mb-6">
                {settings.business_name || 'Our Laundry Service'}
              </h2>
              
              <div className="space-y-6 mb-10">
                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone</p>
                    <p className="text-lg font-bold text-slate-800">{settings.contact_phone || 'Not available'}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</p>
                    <p className="text-lg font-bold text-slate-800">{settings.contact_email || 'Not available'}</p>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address</p>
                    <p className="text-lg font-bold text-slate-800">Kitengela Town, Kenya</p>
                    <p className="text-sm text-slate-500">Serving the greater Kitengela area with free pickup and delivery.</p>
                  </div>
                </div>
              </div>

              {/* Quick Contact Form */}
              <div className="pt-8 border-t border-slate-100">
                <h3 className="text-lg font-bold text-[#1a1c4b] mb-4">Send us a message</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Your Name" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none"
                  />
                  <input 
                    type="email" 
                    placeholder="Your Email" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none"
                  />
                  <textarea 
                    placeholder="How can we help?" 
                    required 
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none resize-none"
                  />
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-3.5 rounded-xl transition-all shadow-md disabled:bg-slate-300"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* RIGHT: Embedded Kitengela Map */}
          <div className="w-full lg:w-7/12 min-h-[400px] lg:min-h-full bg-slate-200 relative">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127622.75971485906!2d36.87979641777218!3d-1.5036980590824795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f768007a0dc23%3A0xc39bc6b3c9fc13c3!2sKitengela!5e0!3m2!1sen!2ske!4v1716900000000!5m2!1sen!2ske" 
              width="100%" 
              height="100%" 
              style={{ border: 0, minHeight: '100%', position: 'absolute', top: 0, left: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Kitengela Location Map"
            ></iframe>
          </div>

        </div>
      </section>
    </div>
  );
}