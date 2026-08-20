'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import CookieConsentBanner from '@/components/CookieConsentBanner'; // Ensure this path matches your folder structure

export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<any>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setSettings(res.data || {});
      } catch (err) {
        console.error('Failed to load layout settings', err);
      }
    };
    
    fetchSettings();

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      setIsLoggedIn(!!token);

      const handleScroll = () => {
        setScrolled(window.scrollY > 20);
      };
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // Prevent background scrolling when mobile menu drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const businessName = settings.business_name || 'Freshmark';
  const ctaLink = isLoggedIn ? '/customer/new-order' : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBFF] selection:bg-[#ffd500] selection:text-[#1a1c4b] font-sans">
      
      {/* =========================================
          EXPERIENTIAL FLOATING HEADER
      ========================================= */}
      <header 
        className={`fixed inset-x-0 z-50 transition-all duration-500 flex justify-center ${
          scrolled ? 'top-0 md:top-4' : 'top-0 md:top-6'
        }`}
      >
        <div 
          className={`w-full transition-all duration-500 flex items-center justify-between px-4 sm:px-6 md:px-8 py-3 
            ${scrolled 
              ? 'md:max-w-5xl bg-white/80 backdrop-blur-2xl md:border md:border-white/50 md:shadow-[0_8px_30px_rgb(0,0,0,0.06)] md:rounded-[2rem]' 
              : 'max-w-7xl bg-white/0 border-transparent'
            }
            bg-white/90 backdrop-blur-xl border-b border-slate-200/50 md:bg-transparent md:border-none
          `}
        >
          
          {/* Logo */}
          <Link href="/" className="flex items-center group relative z-50">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="h-10 sm:h-12 w-auto object-contain transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-tr from-[#1a1c4b] to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-900/20 group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
                  {businessName.substring(0, 2).toUpperCase()}
                </div>
                <span className="font-black text-xl tracking-tight text-[#1a1c4b] hidden sm:block">{businessName}</span>
              </div>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {['Home', 'Services', 'Pricing', 'Contact'].map((item) => (
              <Link 
                key={item}
                href={item === 'Home' ? '/' : `/${item.toLowerCase()}`} 
                className="relative px-4 py-2 text-sm font-bold text-slate-600 hover:text-[#1a1c4b] transition-colors rounded-full hover:bg-slate-100/50 group"
              >
                {item}
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#ffd500] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-4 relative z-50">
            <Link 
              href="/login" 
              className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#1a1c4b] transition-all"
              aria-label="Customer Account"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </Link>
            
            <Link 
              href={ctaLink} 
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-full p-3.5 sm:p-4 px-5 sm:px-6 font-black text-xs sm:text-sm text-white bg-[#1a1c4b] shadow-[0_0_20px_rgba(26,28,75,0.2)] hover:shadow-[0_0_30px_rgba(26,28,75,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-12deg)_translateX(-100%)] group-hover:duration-1000 group-hover:[transform:skew(-12deg)_translateX(100%)]">
                <div className="relative h-full w-8 bg-white/20"></div>
              </span>
              <span className="relative flex items-center gap-2 whitespace-nowrap">
                Schedule Pickup
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              </span>
            </Link>

            {/* Mobile Hamburger Button */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden relative w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#1a1c4b] focus:outline-none hover:bg-slate-200 transition-colors"
              aria-label="Open Menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* =========================================
          CLASSIC SIDE-DRAWER MOBILE MENU
      ========================================= */}
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          mobileMenuOpen ? 'opacity-150 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Side Panel Drawer */}
      <div 
        className={`fixed top-0 right-0 z-50 h-full w-4/5 max-w-xs bg-white shadow-2xl transition-transform duration-300 ease-out md:hidden flex flex-col ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <span className="font-black text-lg text-[#1a1c4b]">Navigation</span>
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors"
            aria-label="Close Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        {/* Drawer Links */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
          <nav className="space-y-2">
            {[
              { name: 'Home', href: '/' },
              { name: 'Services', href: '/services' },
              { name: 'Pricing', href: '/pricing' },
              { name: 'Contact', href: '/contact' },
            ].map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 px-4 rounded-xl text-base font-bold text-slate-700 hover:bg-indigo-50 hover:text-[#1a1c4b] transition-all group"
              >
                <span>{link.name}</span>
                <svg className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
              </Link>
            ))}
          </nav>

          <div className="pt-6 border-t border-slate-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 px-4">Client Portal</p>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              </div>
              <span>Sign In to Account</span>
            </Link>
          </div>
        </div>

        {/* Drawer Footer Info */}
        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Need immediate assistance?</p>
          <p className="text-sm font-bold text-[#1a1c4b] mt-0.5">{settings.contact_phone || '+254 700 000 000'}</p>
        </div>
      </div>

      {/* Main Page Content */}
      <main className="flex-1 pt-20 md:pt-0">
        {children}
      </main>

      {/* =========================================
          DEEP-SPACE PREMIUM FOOTER
      ========================================= */}
      <footer className="bg-[#0b0c16] text-slate-400 pt-24 pb-12 relative overflow-hidden mt-20">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none translate-y-1/3 -translate-x-1/3"></div>
        
        <div className="absolute top-10 left-1/2 -translate-x-1/2 text-[12vw] font-black text-white/[0.02] tracking-tighter pointer-events-none whitespace-nowrap select-none">
          {businessName.toUpperCase()}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 mb-20">
            
            <div className="md:col-span-5 space-y-8">
              <div className="flex items-center">
                {settings.logo_url ? (
                  <img src={settings.logo_url} alt="Logo" className="h-14 w-auto object-contain brightness-0 invert opacity-90" />
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#ffd500] text-[#0b0c16] rounded-xl flex items-center justify-center font-black text-lg">
                      {businessName.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="font-black text-2xl tracking-tight text-white">{businessName}</span>
                  </div>
                )}
              </div>
              
              <p className="text-base text-slate-400 leading-relaxed max-w-sm">
                Redefining garment care. Premium laundry and dry cleaning services delivered directly to your door with real-time tracking.
              </p>

              <div className="max-w-sm">
                <p className="text-xs font-bold text-white uppercase tracking-widest mb-3">Join our newsletter</p>
                <div className="relative flex items-center">
                  <input 
                    type="email" 
                    placeholder="Enter your email..." 
                    className="w-full bg-white/5 border border-white/10 rounded-full py-3.5 pl-5 pr-14 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all"
                  />
                  <button className="absolute right-1.5 w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center text-white transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h4 className="text-white font-bold mb-6 text-sm">Services</h4>
                <ul className="space-y-4 text-sm">
                  <li><Link href="/services" className="hover:text-indigo-400 transition-colors">Wash & Fold</Link></li>
                  <li><Link href="/services" className="hover:text-indigo-400 transition-colors">Dry Cleaning</Link></li>
                  <li><Link href="/services" className="hover:text-indigo-400 transition-colors">Ironing & Pressing</Link></li>
                  <li><Link href="/services" className="hover:text-indigo-400 transition-colors">Commercial Care</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="text-white font-bold mb-6 text-sm">Company</h4>
                <ul className="space-y-4 text-sm">
                  <li><Link href="/" className="hover:text-indigo-400 transition-colors">Our Story</Link></li>
                  <li><Link href="/pricing" className="hover:text-indigo-400 transition-colors">Pricing Structure</Link></li>
                  <li><Link href="/contact" className="hover:text-indigo-400 transition-colors">Contact Support</Link></li>
                  <li><Link href="/login" className="hover:text-indigo-400 transition-colors">Client Portal</Link></li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h4 className="text-white font-bold mb-6 text-sm">Connect</h4>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                    <span>{settings.contact_phone || '+254 700 000 000'}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                    <span className="break-all">{settings.contact_email || 'hello@freshmark.co.ke'}</span>
                  </li>
                </ul>

                <div className="flex gap-3 mt-6">
                  {settings.social_facebook && (
                    <a href={settings.social_facebook} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path></svg>
                    </a>
                  )}
                  {settings.social_instagram && (
                    <a href={settings.social_instagram} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd"></path></svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-500">
            <p>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Cookie Consent Banner */}
      <CookieConsentBanner />
      
    </div>
  );
}