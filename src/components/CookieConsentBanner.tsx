'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CookieConsentBanner() {
  const [showCookieBanner, setShowCookieBanner] = useState(false);

  useEffect(() => {
    // Check if the user has already accepted cookies on component mount
    if (typeof window !== 'undefined' && !localStorage.getItem('cookie_consent_accepted')) {
      setShowCookieBanner(true);
    }
  }, []);

  const handleAcceptCookies = () => {
    localStorage.setItem('cookie_consent_accepted', 'true');
    setShowCookieBanner(false);
  };

  if (!showCookieBanner) return null;

  return (
    <div className="fixed bottom-6 left-6 right-6 sm:left-auto sm:right-6 sm:max-w-md z-[9999] bg-[#1a1c4b] text-white p-6 rounded-3xl shadow-2xl border border-indigo-900/50 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom duration-300">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center font-black shrink-0">
          🍪
        </div>
        <div>
          <h4 className="font-black text-base text-white">We value your privacy</h4>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            We use cookies to personalize content, analyze traffic, and ensure you get the best experience on our platform. Read our{' '}
            <Link href="/privacy-policy" className="text-orange-400 hover:text-orange-300 underline font-bold transition-colors">
              Privacy Policy
            </Link>.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 pt-2">
        <button 
          onClick={handleAcceptCookies}
          className="w-full bg-orange-500 hover:bg-orange-400 text-white font-black text-xs py-3 px-5 rounded-xl transition-all shadow-md hover:-translate-y-0.5"
        >
          Accept All Cookies
        </button>
      </div>
    </div>
  );
}