'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CookieConsentBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if the user has already accepted or declined cookies
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'accepted');
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie_consent', 'declined');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 bg-[#0a0c27]/95 backdrop-blur-md border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.3)] animate-in slide-in-from-bottom duration-300">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-300 text-sm">
        
        <div className="space-y-1 text-center sm:text-left">
          <p className="font-black text-white text-base">🍪 We value your privacy</p>
          <p className="text-xs sm:text-sm text-indigo-100/80">
            We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. Read our{' '}
            <Link href="/privacy-policy" className="text-[#ffd500] hover:underline font-bold">
              Privacy Policy
            </Link>{' '}
            to learn more.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-center">
          <button
            onClick={handleDecline}
            className="flex-1 sm:flex-none px-5 py-3 rounded-2xl border border-white/20 hover:bg-white/5 text-slate-300 font-bold transition-all text-xs sm:text-sm"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black transition-all text-xs sm:text-sm shadow-lg shadow-yellow-500/20"
          >
            Accept All
          </button>
        </div>

      </div>
    </div>
  );
}