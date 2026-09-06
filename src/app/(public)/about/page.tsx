'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

// --- Minimalist Icon Set ---
const Icon = {
  Shield: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Smartphone: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="18" x2="12.01" y2="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Clock: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Leaf: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M11 20A7 7 0 014 13V4l9 9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 20A7 7 0 0018 13V4l-9 9" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="11" y1="20" x2="11" y2="13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ArrowRight: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12 5 19 12 12 19" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
};

export default function AboutPage() {
  const [settings, setSettings] = useState<any>({});

  useEffect(() => {
    // Fetch settings to get gallery images dynamically
    api.get('/settings')
      .then(res => setSettings(res.data || {}))
      .catch(err => console.error('Failed to load settings', err));
      
    // Set page title dynamically since it's a client component
    document.title = 'About Us | FreshMark Dry Cleaners';
  }, []);

  // Helper to format image paths properly (either full URL or prepended with storage path)
  const getImageUrl = (key: string) => {
    const val = settings[key];
    if (!val || typeof val !== 'string') return null;
    if (val.startsWith('http')) return val;
    return `https://api.freshmarkdrycleaners.co.ke/storage/${val}`;
  };

  // Compile active images from settings (Checks URL inputs or File path inputs from the DB)
  const galleryImages = [
    getImageUrl('about_gallery_url_1') || getImageUrl('about_gallery_file_1'),
    getImageUrl('about_gallery_url_2') || getImageUrl('about_gallery_file_2'),
    getImageUrl('about_gallery_url_3') || getImageUrl('about_gallery_file_3'),
    getImageUrl('about_gallery_url_4') || getImageUrl('about_gallery_file_4'),
  ].filter(Boolean); // Remove empty slots

  return (
    <div className="w-full bg-[#F4F5F7]">
      
      {/* =========================================
          1. HERO SECTION
      ========================================= */}
      <section className="relative bg-white border-b border-slate-200 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-block py-1 px-3 rounded-sm bg-orange-50 text-[#f97316] text-xs font-semibold uppercase tracking-widest mb-6 border border-orange-100">
              Our Story
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-[#1A1C4B] tracking-tight leading-tight mb-6">
              Redefining Garment Care for the Modern Lifestyle.
            </h1>
            <p className="text-base md:text-lg text-slate-500 font-normal leading-relaxed max-w-2xl">
              {settings.business_name || 'FreshMark'} was born out of a simple necessity: the need for a reliable, high-quality laundry service that fits seamlessly into busy schedules. We blend traditional fabric care expertise with modern technology to deliver unparalleled convenience across Kenya.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          2. MISSION & VISION (Two Column)
      ========================================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
            
            {/* Left Image / Branding Element */}
            <div className="relative aspect-square md:aspect-auto md:h-[500px] bg-slate-100 rounded-sm border border-slate-200 flex items-center justify-center overflow-hidden">
              <div className="absolute w-64 h-64 bg-[#1A1C4B] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
              <div className="absolute w-64 h-64 bg-[#f97316] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000 right-10 top-10"></div>
              
              <div className="relative z-10 text-center">
                {settings.logo_url ? (
                  <img src={settings.logo_url} alt="Logo" className="h-16 w-auto object-contain mx-auto mb-4" />
                ) : (
                  <div className="w-16 h-16 rounded-sm bg-[#1A1C4B] text-white flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-sm">F</div>
                )}
                <h3 className="text-xl font-semibold text-[#1A1C4B] tracking-tight">{settings.business_name || 'FreshMark'}</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">Established</p>
              </div>
            </div>

            {/* Right Text Content */}
            <div className="space-y-10">
              <div>
                <h2 className="text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-4">Our Mission</h2>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  To provide a flawless, tech-enabled laundry experience that gives our clients their time back. We handle every garment with precision, ensuring that you always step out looking your absolute best, without the hassle of traditional laundry days.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-4">The Standard</h2>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  We don't just wash clothes; we care for fabrics. From delicate silks to heavy drapery, our facility is equipped with state-of-the-art cleaning technology. Combined with our strict quality control processes, we ensure your items are returned spotless, fresh, and perfectly pressed.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          3. DYNAMIC IMAGE GALLERY
      ========================================= */}
      {galleryImages.length > 0 && (
        <section className="bg-white border-y border-slate-200 py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-semibold text-[#1A1C4B] tracking-tight mb-4">Inside the Facility</h2>
              <p className="text-sm text-slate-500 font-normal">
                Take a look at our premium equipment, clean spaces, and dedicated team.
              </p>
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 ${galleryImages.length > 2 ? 'lg:grid-cols-4' : 'lg:grid-cols-2'} gap-4`}>
              {galleryImages.map((imgSrc, idx) => (
                <div key={idx} className="aspect-square rounded-sm overflow-hidden bg-slate-100 border border-slate-200 group relative">
                  <img 
                    src={imgSrc as string} 
                    alt={`Gallery Feature ${idx + 1}`} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  />
                  <div className="absolute inset-0 bg-[#1A1C4B]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================
          4. CORE VALUES GRID
      ========================================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-semibold text-[#1A1C4B] tracking-tight mb-4">Why Choose Us?</h2>
            <p className="text-sm text-slate-500 font-normal">
              We have built our service around four core pillars designed to provide you with total peace of mind.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Value 1 */}
            <div className="bg-white p-8 rounded-sm border border-slate-200 shadow-sm transition-colors hover:border-[#1A1C4B]">
              <div className="w-12 h-12 bg-slate-50 rounded-sm border border-slate-100 flex items-center justify-center text-[#1A1C4B] mb-6">
                <Icon.Shield className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#1A1C4B] mb-3">Uncompromising Quality</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                We utilize premium, industry-grade solvents and meticulous inspection processes to ensure superior cleaning results.
              </p>
            </div>

            {/* Value 2 */}
            <div className="bg-white p-8 rounded-sm border border-slate-200 shadow-sm transition-colors hover:border-[#1A1C4B]">
              <div className="w-12 h-12 bg-slate-50 rounded-sm border border-slate-100 flex items-center justify-center text-[#f97316] mb-6">
                <Icon.Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#1A1C4B] mb-3">Tech-Driven Transparency</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Through our client portal, you can track your garments in real-time—from washing to drying, to ready for delivery.
              </p>
            </div>

            {/* Value 3 */}
            <div className="bg-white p-8 rounded-sm border border-slate-200 shadow-sm transition-colors hover:border-[#1A1C4B]">
              <div className="w-12 h-12 bg-slate-50 rounded-sm border border-slate-100 flex items-center justify-center text-[#1A1C4B] mb-6">
                <Icon.Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#1A1C4B] mb-3">Time-Saving Convenience</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Schedule pickups online in seconds. We collect from your door and deliver back perfectly pressed and packaged.
              </p>
            </div>

            {/* Value 4 */}
            <div className="bg-white p-8 rounded-sm border border-slate-200 shadow-sm transition-colors hover:border-[#1A1C4B]">
              <div className="w-12 h-12 bg-slate-50 rounded-sm border border-slate-100 flex items-center justify-center text-emerald-600 mb-6">
                <Icon.Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#1A1C4B] mb-3">Eco-Conscious Care</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                We prioritize eco-friendly detergents and highly efficient machines that are gentle on your fabrics and the environment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          5. CALL TO ACTION
      ========================================= */}
      <section className="py-20 bg-[#1A1C4B] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight mb-6">Experience the Difference.</h2>
          <p className="text-sm text-slate-300 font-normal mb-8 max-w-xl mx-auto leading-relaxed">
            Ready to take laundry off your to-do list? Create an account today to schedule your first pickup and start earning loyalty points.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/login" 
              className="w-full sm:w-auto bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold py-3 px-8 rounded-sm text-sm transition-colors flex items-center justify-center gap-2"
            >
              Client Portal
              <Icon.ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href="/services" 
              className="w-full sm:w-auto bg-transparent border border-white/20 hover:bg-white/10 text-white font-semibold py-3 px-8 rounded-sm text-sm transition-colors flex items-center justify-center"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}