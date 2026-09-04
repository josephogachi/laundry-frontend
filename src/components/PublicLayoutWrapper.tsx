'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import api from '@/lib/api';

const Icon = {
  Menu: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Send: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  WhatsApp: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<any>({});
  const pathname = usePathname();

  // Newsletter State
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    // Fetch global settings (for contact info, social links, WhatsApp number, and Logo)
    const fetchSettings = async () => {
      try {
        const response = await api.get('/settings');
        setSettings(response.data || {});
      } catch (err) {
        console.error('Failed to load settings', err);
      }
    };
    fetchSettings();
  }, []);

  // Format phone number for WhatsApp link
  const getWhatsAppLink = (phone: string) => {
    if (!phone) return '#';
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1);
    }
    return `https://wa.me/${cleaned}`;
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubscribing(true);
    setNewsletterMsg({ type: '', text: '' });

    try {
      await api.post('/newsletter-subscriptions', { email });
      setNewsletterMsg({ type: 'success', text: 'Thank you for subscribing!' });
      setEmail('');
    } catch (err: any) {
      setNewsletterMsg({ 
        type: 'error', 
        text: err.response?.data?.message || 'Failed to subscribe. Please try again.' 
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  // Helper to render the dynamic logo or the fallback text logo
  const renderLogo = (isDarkTheme = false) => {
    if (settings.logo_url) {
      return (
        <img 
          src={settings.logo_url} 
          alt={settings.company_name || 'Company Logo'} 
          className="h-8 w-auto object-contain"
        />
      );
    }
    // Fallback if no logo is uploaded
    return (
      <div className="flex items-center gap-2">
        <span className={`w-8 h-8 rounded-sm flex items-center justify-center font-medium text-lg ${isDarkTheme ? 'bg-white text-[#0a0f24]' : 'bg-[#1A1C4B] text-white'}`}>
          {settings.company_name ? settings.company_name.charAt(0).toUpperCase() : 'F'}
        </span>
        <span className={`font-semibold text-xl tracking-tight ${isDarkTheme ? 'text-white' : 'text-[#1A1C4B]'}`}>
          {settings.company_name || 'FreshMark'}
        </span>
      </div>
    );
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased text-slate-800 bg-[#F4F5F7]">
      
      {/* =========================================
          1. HEADER (Minimalist & Responsive)
      ========================================= */}
      <header className="fixed top-0 left-0 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Logo Area */}
            <div className="flex-shrink-0 flex items-center">
              <Link href="/">
                {renderLogo(false)}
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.path} 
                  href={link.path}
                  className={`text-sm transition-colors ${
                    pathname === link.path 
                      ? 'text-[#f97316] font-medium' 
                      : 'text-slate-500 hover:text-[#1A1C4B] font-normal'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <Link 
                href="/login" 
                className="text-sm font-medium text-slate-600 hover:text-[#1A1C4B] transition-colors"
              >
                Sign In
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-500 hover:text-[#1A1C4B] p-2"
              >
                {isMobileMenuOpen ? <Icon.X className="h-6 w-6" /> : <Icon.Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 pt-2 pb-6 space-y-1 shadow-lg absolute w-full left-0">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-3 rounded-sm text-sm ${
                  pathname === link.path 
                    ? 'bg-orange-50 text-[#f97316] font-medium' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#1A1C4B] font-normal'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center bg-slate-100 text-[#1A1C4B] px-3 py-3 rounded-sm text-sm font-medium hover:bg-slate-200 transition-colors"
              >
                Sign In / Client Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* =========================================
          2. MAIN CONTENT
      ========================================= */}
      <main className="flex-grow pt-20">
        {children}
      </main>

      {/* =========================================
          3. MINIMALIST DARK FOOTER & NEWSLETTER
      ========================================= */}
      <footer className="bg-[#0a0f24] text-slate-300 pt-16 pb-8 border-t border-[#0a0f24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 mb-12">
            
            {/* Brand & Intro */}
            <div className="md:col-span-4">
              <div className="mb-5 inline-block">
                {renderLogo(true)}
              </div>
              <p className="text-sm text-slate-400 font-normal leading-relaxed mb-6 pr-4">
                Premium dry cleaning and laundry services in Kenya. Redefining garment care with convenience, precision, and state-of-the-art tracking.
              </p>
              {settings.support_email && (
                <p className="text-sm text-slate-300 font-medium">{settings.support_email}</p>
              )}
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 md:col-start-6">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-5">Quick Links</h4>
              <ul className="space-y-3">
                {navLinks.map(link => (
                  <li key={link.path}>
                    <Link href={link.path} className="text-sm text-slate-400 hover:text-[#f97316] transition-colors font-normal">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter Subscription */}
            <div className="md:col-span-4">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-5">Subscribe to Offers</h4>
              <p className="text-sm text-slate-400 font-normal mb-4">
                Join our newsletter for exclusive laundry discounts and updates.
              </p>
              
              <form onSubmit={handleNewsletterSubmit} className="relative">
                <input
                  type="email"
                  required
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm rounded-sm pl-4 pr-12 py-3 outline-none focus:bg-white/10 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] transition-all font-normal"
                />
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="absolute right-1.5 top-1.5 bottom-1.5 w-10 bg-[#f97316] hover:bg-[#ea580c] text-white rounded-sm flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  <Icon.Send className="w-4 h-4" />
                </button>
              </form>
              
              {newsletterMsg.text && (
                <p className={`mt-2 text-xs font-medium ${newsletterMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {newsletterMsg.text}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-500 font-normal">
              &copy; {new Date().getFullYear()} {settings.company_name || 'FreshMark Dry Cleaners'}. All rights reserved.
            </p>
            <div className="flex gap-4">
              <Link href="/privacy" className="text-xs text-slate-500 hover:text-slate-300 font-normal transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="text-xs text-slate-500 hover:text-slate-300 font-normal transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* =========================================
          4. FLOATING WHATSAPP BUTTON
      ========================================= */}
      {(settings.contact_phone || settings.whatsapp_number) && (
        <a 
          href={getWhatsAppLink(settings.whatsapp_number || settings.contact_phone)}
          target="_blank" 
          rel="noreferrer"
          className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#20bd5a] text-white p-3.5 rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 flex items-center justify-center group"
          aria-label="Chat with us on WhatsApp"
        >
          <Icon.WhatsApp className="w-7 h-7" />
          
          {/* Tooltip on hover */}
          <span className="absolute right-full mr-4 bg-white text-slate-700 text-xs font-medium px-3 py-1.5 rounded-sm shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
            Chat with us
          </span>
        </a>
      )}

    </div>
  );
}