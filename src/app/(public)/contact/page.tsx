'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function ContactPage() {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);

  // Expanded form state to match the reference design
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
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Sends the message to the Laravel backend for the Admin Dashboard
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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Contact Details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full font-sans text-slate-800 bg-white min-h-screen">
      
      {/* =========================================
          1. FULL-WIDTH IMAGE HERO
      ========================================= */}
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${settings.hero_media_url || 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=2000&auto=format&fit=crop'}')` }}
        ></div>
        <div className="absolute inset-0 bg-[#1a1c4b]/80 mix-blend-multiply"></div>
        
        {/* Abstract circles for creative flair */}
        <div className="absolute top-20 left-20 w-8 h-8 rounded-full border-4 border-white/10"></div>
        <div className="absolute bottom-20 right-32 w-16 h-16 rounded-full border-4 border-white/10"></div>

        <div className="relative z-10 text-center">
          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight">Contact Us</h1>
          <div className="flex items-center justify-center gap-2 mt-4 text-sm font-bold text-indigo-200 uppercase tracking-widest">
            <span>Home</span>
            <span className="w-1.5 h-1.5 bg-[#ffd500] rounded-full"></span>
            <span className="text-white">Contact</span>
          </div>
        </div>
      </section>

      {/* =========================================
          2. SPLIT CONTACT SECTION
      ========================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          {/* LEFT: Information & Dashed Pills */}
          <div>
            <span className="text-indigo-600 font-bold uppercase tracking-widest text-xs mb-4 block">
              Contact Us
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-[#1a1c4b] leading-tight mb-6">
              Feel Free To Contact & <br /> Get In Touch !
            </h2>
            <p className="text-slate-500 leading-relaxed mb-12">
              Have questions about our services, pricing, or need support with an ongoing order? Reach out to us through any of the channels below and our dedicated team will assist you immediately.
            </p>

            <div className="space-y-6">
              {/* Email Pill */}
              <div className="flex items-center gap-6 p-3 pr-8 border-2 border-dashed border-slate-200 rounded-full hover:border-indigo-300 transition-colors bg-white">
                <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1a1c4b] mb-0.5">Email Address :</p>
                  <p className="text-slate-500 text-sm">{settings.contact_email || 'info@freshmark.co.ke'}</p>
                </div>
              </div>

              {/* Phone Pill */}
              <div className="flex items-center gap-6 p-3 pr-8 border-2 border-dashed border-slate-200 rounded-full hover:border-indigo-300 transition-colors bg-white">
                <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1a1c4b] mb-0.5">Phone Number :</p>
                  <p className="text-slate-500 text-sm">{settings.contact_phone || '+254 700 000 000'}</p>
                </div>
              </div>

              {/* Location Pill */}
              <div className="flex items-center gap-6 p-3 pr-8 border-2 border-dashed border-slate-200 rounded-full hover:border-indigo-300 transition-colors bg-white">
                <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1a1c4b] mb-0.5">Location Address :</p>
                  <p className="text-slate-500 text-sm">Kitengela Town, Kajiado, Kenya</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Contact Form & Socials */}
          <div className="flex flex-col">
            <form onSubmit={handleSubmit} className="space-y-4 mb-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Your Name..." 
                  required 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 rounded-full px-6 py-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none border border-transparent focus:border-indigo-200 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                />
                <input 
                  type="email" 
                  placeholder="Your Email..." 
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-50 rounded-full px-6 py-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none border border-transparent focus:border-indigo-200 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                />
                <input 
                  type="text" 
                  placeholder="Your Subject..." 
                  required 
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  className="w-full bg-slate-50 rounded-full px-6 py-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none border border-transparent focus:border-indigo-200 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                />
                <input 
                  type="tel" 
                  placeholder="Your Number..." 
                  required 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-50 rounded-full px-6 py-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none border border-transparent focus:border-indigo-200 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                />
              </div>
              
              <textarea 
                placeholder="Enter Your Message..." 
                required 
                rows={6}
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full bg-slate-50 rounded-3xl px-6 py-5 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none border border-transparent focus:border-indigo-200 transition-all font-medium text-slate-700 placeholder:text-slate-400 resize-none"
              />
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-10 rounded-full transition-all shadow-lg shadow-indigo-500/30 disabled:bg-slate-300 disabled:shadow-none text-sm tracking-wide mt-2"
              >
                {isSubmitting ? 'SENDING...' : 'SUBMIT MESSAGE'}
              </button>
            </form>

            {/* Social Media Links from CMS */}
            <div>
              <h3 className="text-[#1a1c4b] font-bold mb-4">Follow us on social media :</h3>
              <div className="flex items-center gap-3">
                
                {/* Facebook (Conditional based on CMS) */}
                {settings.social_facebook && (
                  <a href={settings.social_facebook} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-[#3b5998] text-white flex items-center justify-center hover:-translate-y-1 transition-transform shadow-md">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                  </a>
                )}
                
                {/* Instagram (Conditional based on CMS) */}
                {settings.social_instagram && (
                  <a href={settings.social_instagram} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888] text-white flex items-center justify-center hover:-translate-y-1 transition-transform shadow-md">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                  </a>
                )}

                {/* WhatsApp (Always available if phone exists) */}
                {settings.contact_phone && (
                  <a href={`https://wa.me/${settings.contact_phone.replace(/\s+/g, '')}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:-translate-y-1 transition-transform shadow-md">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.031 0C5.385 0 0 5.385 0 12.03c0 2.646.828 5.143 2.378 7.214L.61 24l4.908-1.554A11.956 11.956 0 0012.031 24c6.643 0 12.03-5.384 12.03-12.03C24.06 5.385 18.674 0 12.031 0zm-.016 21.986c-2.228 0-4.417-.585-6.33-1.693l-.454-.266-3.639 1.153.97-3.52-.292-.464A10.027 10.027 0 012.015 12.03c0-5.524 4.493-10.016 10.017-10.016 5.525 0 10.017 4.492 10.017 10.016 0 5.525-4.492 10.017-10.017 10.017zm5.556-7.558c-.305-.153-1.802-.89-2.08-.992-.278-.102-.482-.153-.685.153-.203.306-.788.992-.966 1.196-.178.204-.356.23-.661.077-.305-.153-1.286-.474-2.45-1.513-.907-.81-1.518-1.81-1.696-2.116-.178-.306-.02-.472.133-.624.137-.137.305-.357.457-.535.153-.178.204-.306.305-.51.102-.204.05-.383-.025-.536-.076-.153-.685-1.651-.94-2.261-.247-.594-.497-.514-.685-.523-.178-.009-.381-.009-.585-.009-.204 0-.534.076-.813.383-.28.306-1.068 1.045-1.068 2.548 0 1.503 1.093 2.956 1.246 3.16.153.204 2.158 3.29 5.228 4.615 2.115.912 2.87.973 3.916.822 1.17-.168 3.56-1.454 4.068-2.86.51-1.406.51-2.612.357-2.86-.153-.25-.56-.4-.865-.552z" clipRule="evenodd" /></svg>
                  </a>
                )}
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* =========================================
          3. FULL-WIDTH MAP
      ========================================= */}
      <section className="w-full h-[500px] bg-slate-200">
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