'use client';

import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import PublicLayoutWrapper from '@/components/PublicLayoutWrapper';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

export default function NotFound() {
  return (
    
      <div className={`min-h-[80vh] flex flex-col items-center justify-center bg-[#FAFBFF] px-4 py-28 text-center ${jakarta.className}`}>
        <div className="max-w-lg w-full bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(26,28,75,0.06)] p-8 md:p-12 border border-slate-100">
          
          {/* Icon Container */}
          <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>

          {/* Error Tag */}
          <span className="text-orange-500 text-[10px] font-black uppercase tracking-widest block mb-2">
            Error 404
          </span>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-black text-[#1a1c4b] mb-4">
            Oops! Lost in the Wash
          </h1>

          {/* Description */}
          <p className="text-slate-500 font-medium text-sm md:text-base mb-8 leading-relaxed">
            The page you are looking for doesn't exist, has been moved, or is temporarily out of service. Let's get you back on track.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link 
              href="/" 
              className="bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black text-xs uppercase tracking-widest py-4 px-6 rounded-xl transition-all shadow-lg shadow-indigo-950/20 hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
              Back to Homepage
            </Link>
            <Link 
              href="/services" 
              className="bg-slate-100 hover:bg-slate-200 text-[#1a1c4b] font-black text-xs uppercase tracking-widest py-4 px-6 rounded-xl transition-colors flex items-center justify-center"
            >
              View Services
            </Link>
          </div>

        </div>
      </div>
    
  );
}