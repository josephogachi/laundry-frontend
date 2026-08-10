'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<any>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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

    // Check if the user is currently authenticated
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      setIsLoggedIn(!!token);
    }
  }, []);

  const businessName = settings.business_name || 'Freshmark Dry Cleaners';
  // Route to the dashboard if logged in, otherwise direct to the login page
  const ctaLink = isLoggedIn ? '/customer/new-order' : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-[#ffd500] selection:text-[#1a1c4b]">
      
      {/* =========================================
          DYNAMIC MODERN HEADER
      ========================================= */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          
          {/* Logo Image Only (No Text) */}
          <Link href="/" className="flex items-center group py-2">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="h-12 sm:h-16 w-auto object-contain group-hover:scale-105 transition-transform" />
            ) : (
              <div className="w-12 h-12 bg-[#1a1c4b] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
                {businessName.substring(0, 2).toUpperCase()}
              </div>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 font-bold text-sm text-slate-600">
            <Link href="/" className="hover:text-[#1a1c4b] transition-colors">Home</Link>
            <Link href="/services" className="hover:text-[#1a1c4b] transition-colors">Services</Link>
            <Link href="/pricing" className="hover:text-[#1a1c4b] transition-colors">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1a1c4b] transition-colors">Contact</Link>
          </nav>

          {/* Call to Actions & Mobile Menu Button */}
          <div className="flex items-center gap-3">
            <Link href="/login" className="p-2.5 text-slate-600 hover:text-[#1a1c4b] transition-colors hidden sm:flex items-center justify-center rounded-xl hover:bg-slate-100" title="Customer Account">
              <span className="sr-only">Account</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </Link>
            
            <Link href={ctaLink} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white text-xs sm:text-sm font-black px-5 py-3 rounded-2xl transition-all shadow-lg shadow-indigo-950/20 whitespace-nowrap">
              Schedule Pickup
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-[#1a1c4b] focus:outline-none"
              aria-label="Toggle Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path>
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl py-6 px-6 space-y-4 animate-in slide-in-from-top duration-200">
            <nav className="flex flex-col space-y-3 font-bold text-slate-700 text-base">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b] transition-colors">Home</Link>
              <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b] transition-colors">Services</Link>
              <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b] transition-colors">Pricing</Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b] transition-colors">Contact</Link>
              <div className="pt-3 border-t border-slate-100">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b] flex items-center gap-3 transition-colors">
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                  Customer Account Login
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* =========================================
          DYNAMIC PROFESSIONAL FOOTER
      ========================================= */}
      <footer className="bg-[#1a1c4b] text-slate-300 pt-20 pb-10 border-t border-indigo-950 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 relative z-10">
          
          {/* Logo & Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="h-20 w-auto object-contain brightness-0 invert opacity-95" />
              ) : (
                <div className="w-10 h-10 bg-[#ffd500] text-[#1a1c4b] rounded-xl flex items-center justify-center font-black text-lg">
                  {businessName.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <p className="text-sm text-indigo-100/70 leading-relaxed">
              Premium laundry and dry cleaning services delivered right to your door. Freshness guaranteed.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-3 pt-2">
              {settings.social_facebook && (
                <a href={settings.social_facebook} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white hover:text-[#1a1c4b] transition-all">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path></svg>
                </a>
              )}
              {settings.social_instagram && (
                <a href={settings.social_instagram} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white hover:text-[#1a1c4b] transition-all">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd"></path></svg>
                </a>
              )}
            </div>
          </div>
          
          {/* Services Column */}
          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Services</h4>
            <ul className="space-y-2.5 text-sm text-indigo-100/80">
              <li><Link href="/services" className="hover:text-white transition-colors">Wash & Fold</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Dry Cleaning</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Ironing Only</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Commercial Laundry</Link></li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Company</h4>
            <ul className="space-y-2.5 text-sm text-indigo-100/80">
              <li><Link href="/" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing Info</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Customer Portal</Link></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Contact Info</h4>
            <ul className="space-y-3 text-sm text-indigo-100/80">
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#ffd500] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                <span>{settings.contact_phone || '+254 700 000 000'}</span>
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#ffd500] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <span>{settings.contact_email || 'info@freshmark.co.ke'}</span>
              </li>
              {settings.business_reg_no && (
                <li className="flex items-center gap-3 opacity-80 pt-2">
                  <svg className="w-5 h-5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                  <span>Reg No: {settings.business_reg_no}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
        
        {/* Copyright Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 border-t border-indigo-950 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-indigo-100/60 relative z-10">
          <p>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}