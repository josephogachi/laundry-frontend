'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

// --- Minimalist Icon Set ---
const Icon = {
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Phone: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  MapPin: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function ContactPage() {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    subject: '',
    phone: '',
    message: '' 
  });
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
    document.title = 'Contact Us | FreshMark Dry Cleaners';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await api.post('/contact-messages', formData);
      alert('Message sent successfully! Our team will get back to you shortly.');
      setFormData({ name: '', email: '', subject: '', phone: '', message: '' });
    } catch (err: any) {
      console.error('Failed to send message', err);
      alert(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F5F7]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-[#f97316] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-semibold text-xs uppercase tracking-widest">Loading Contact Details...</p>
        </div>
      </div>
    );
  }

  const inputClass = "w-full bg-white border border-slate-200 rounded-sm px-4 py-3 text-sm focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400";

  return (
    <div className="w-full font-sans text-slate-800 bg-[#F4F5F7] min-h-screen">
      
      {/* =========================================
          1. HERO SECTION
      ========================================= */}
      <section className="relative bg-white border-b border-slate-200 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-block py-1 px-3 rounded-sm bg-orange-50 text-[#f97316] text-xs font-semibold uppercase tracking-widest mb-6 border border-orange-100">
              Get in Touch
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-[#1A1C4B] tracking-tight leading-tight mb-6">
              We'd Love to Hear From You.
            </h1>
            <p className="text-base md:text-lg text-slate-500 font-normal leading-relaxed max-w-2xl">
              Have questions about our laundry services, pricing, or need support with an ongoing order? Reach out and our team will assist you immediately.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          2. SPLIT CONTACT SECTION
      ========================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          
          {/* LEFT: Information Cards */}
          <div className="space-y-8">
            <div>
              <span className="text-xs font-semibold text-[#f97316] uppercase tracking-widest block mb-2">Direct Channels</span>
              <h2 className="text-3xl font-semibold text-[#1A1C4B] tracking-tight mb-4">Let's Start a Conversation</h2>
              <p className="text-sm text-slate-500 leading-relaxed font-normal">
                Choose your preferred communication method or visit our store location in Kitengela.
              </p>
            </div>

            <div className="space-y-4">
              {/* Email Card */}
              <div className="flex items-center gap-5 p-5 bg-white rounded-sm border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-sm bg-orange-50 text-[#f97316] border border-orange-100 flex items-center justify-center shrink-0">
                  <Icon.Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Email Address</p>
                  <p className="text-sm font-semibold text-[#1A1C4B]">{settings.contact_email || 'info@freshmarkdrycleaners.co.ke'}</p>
                </div>
              </div>

              {/* Phone Card */}
              <div className="flex items-center gap-5 p-5 bg-white rounded-sm border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-sm bg-orange-50 text-[#f97316] border border-orange-100 flex items-center justify-center shrink-0">
                  <Icon.Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Phone Number</p>
                  <p className="text-sm font-semibold text-[#1A1C4B]">{settings.contact_phone || '+254 700 000 000'}</p>
                </div>
              </div>

              {/* Location Card */}
              <div className="flex items-center gap-5 p-5 bg-white rounded-sm border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-sm bg-orange-50 text-[#f97316] border border-orange-100 flex items-center justify-center shrink-0">
                  <Icon.MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Store Location</p>
                  <p className="text-sm font-semibold text-[#1A1C4B]">Kitengela Town, Kajiado, Kenya</p>
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Connect on Social Media</h3>
              <div className="flex items-center gap-3">
                {settings.social_facebook && (
                  <a href={settings.social_facebook} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-sm bg-white border border-slate-200 text-[#1A1C4B] hover:bg-slate-50 flex items-center justify-center transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                  </a>
                )}
                {settings.social_instagram && (
                  <a href={settings.social_instagram} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-sm bg-white border border-slate-200 text-[#1A1C4B] hover:bg-slate-50 flex items-center justify-center transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                  </a>
                )}
                {settings.contact_phone && (
                  <a href={`https://wa.me/${settings.contact_phone.replace(/\s+/g, '')}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-sm bg-white border border-slate-200 text-[#1A1C4B] hover:bg-slate-50 flex items-center justify-center transition-colors shadow-sm">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.031 0C5.385 0 0 5.385 0 12.03c0 2.646.828 5.143 2.378 7.214L.61 24l4.908-1.554A11.956 11.956 0 0012.031 24c6.643 0 12.03-5.384 12.03-12.03C24.06 5.385 18.674 0 12.031 0zm-.016 21.986c-2.228 0-4.417-.585-6.33-1.693l-.454-.266-3.639 1.153.97-3.52-.292-.464A10.027 10.027 0 012.015 12.03c0-5.524 4.493-10.016 10.017-10.016 5.525 0 10.017 4.492 10.017 10.016 0 5.525-4.492 10.017-10.017 10.017zm5.556-7.558c-.305-.153-1.802-.89-2.08-.992-.278-.102-.482-.153-.685.153-.203.306-.788.992-.966 1.196-.178.204-.356.23-.661.077-.305-.153-1.286-.474-2.45-1.513-.907-.81-1.518-1.81-1.696-2.116-.178-.306-.02-.472.133-.624.137-.137.305-.357.457-.535.153-.178.204-.306.305-.51.102-.204.05-.383-.025-.536-.076-.153-.685-1.651-.94-2.261-.247-.594-.497-.514-.685-.523-.178-.009-.381-.009-.585-.009-.204 0-.534.076-.813.383-.28.306-1.068 1.045-1.068 2.548 0 1.503 1.093 2.956 1.246 3.16.153.204 2.158 3.29 5.228 4.615 2.115.912 2.87.973 3.916.822 1.17-.168 3.56-1.454 4.068-2.86.51-1.406.51-2.612.357-2.86-.153-.25-.56-.4-.865-.552z" clipRule="evenodd" /></svg>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Contact Form Card */}
          <div className="bg-white p-8 rounded-sm border border-slate-200 shadow-sm">
            <h3 className="text-lg font-semibold text-[#1A1C4B] mb-6">Send Us a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Your Name</label>
                  <input 
                    type="text" 
                    placeholder="John Doe" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Your Email</label>
                  <input 
                    type="email" 
                    placeholder="john@example.com" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Subject</label>
                  <input 
                    type="text" 
                    placeholder="Inquiry about..." 
                    required 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="+254 700 000 000" 
                    required 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className={inputClass}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Message</label>
                <textarea 
                  placeholder="Write your message here..." 
                  required 
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className={`${inputClass} resize-none`}
                />
              </div>
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold py-3.5 rounded-sm transition-colors shadow-sm disabled:opacity-50 text-sm flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting && <Icon.Spinner className="w-4 h-4" />}
                {isSubmitting ? 'Sending Message...' : 'Submit Message'}
              </button>
            </form>
          </div>

        </div>
      </section>

      {/* =========================================
          3. MAP SECTION
      ========================================= */}
      <section className="w-full h-[450px] bg-white border-t border-slate-200">
        <iframe 
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127622.75971485906!2d36.87979641777218!3d-1.5036980590824795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f768007a0dc23%3A0xc39bc6b3c9fc13c3!2sKitengela!5e0!3m2!1sen!2ske!4v1716900000000!5m2!1sen!2ske" 
          width="100%" 
          height="100%" 
          style={{ border: 0 }} 
          allowFullScreen={true} 
          loading="lazy" 
          referrerPolicy="no-referrer-when-downgrade"
          title="Kitengela Location Map"
        ></iframe>
      </section>
      
    </div>
  );
}