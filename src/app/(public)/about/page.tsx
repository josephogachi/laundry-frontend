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
    api.get('/settings')
      .then(res => setSettings(res.data || {}))
      .catch(err => console.error('Failed to load settings', err));
      
    document.title = 'About Us | FreshMark Dry Cleaners';
  }, []);

  const getImageUrl = (key: string) => {
    const val = settings[key];
    if (!val || typeof val !== 'string') return null;
    if (val.startsWith('http')) return val;
    return `https://api.freshmarkdrycleaners.co.ke/storage/${val}`;
  };

  const galleryImages = [
    getImageUrl('about_gallery_url_1') || getImageUrl('about_gallery_file_1'),
    getImageUrl('about_gallery_url_2') || getImageUrl('about_gallery_file_2'),
    getImageUrl('about_gallery_url_3') || getImageUrl('about_gallery_file_3'),
    getImageUrl('about_gallery_url_4') || getImageUrl('about_gallery_file_4'),
  ].filter(Boolean);

  return (
    <div className="w-full bg-[#F4F5F7] font-sans text-slate-800">
      
      {/* =========================================
          1. HERO SECTION (Minimalist Typography)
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
          2. MISSION & VISION
      ========================================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
            
            <div className="relative aspect-square md:aspect-auto md:h-[450px] bg-white rounded-sm border border-slate-200 shadow-sm flex items-center justify-center p-8 overflow-hidden">
              <div className="absolute inset-0 bg-slate-50/50"></div>
              <div className="relative z-10 text-center">
                {settings.logo_url ? (
                  <img src={settings.logo_url} alt="Logo" className="h-16 w-auto object-contain mx-auto mb-4" />
                ) : (
                  <div className="w-16 h-16 rounded-sm bg-[#1A1C4B] text-white flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-sm">F</div>
                )}
                <h3 className="text-xl font-semibold text-[#1A1C4B] tracking-tight">{settings.business_name || 'FreshMark'}</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">Excellence in Fabric Care</p>
              </div>
            </div>

            <div className="space-y-10">
              <div>
                <h2 className="text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-3">Our Mission</h2>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  To provide a flawless, tech-enabled laundry experience that gives our clients their time back. We handle every garment with precision, ensuring that you always step out looking your absolute best, without the hassle of traditional laundry days.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-3">The Standard</h2>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  We don't just wash clothes; we care for fabrics. From delicate silks to heavy drapery, our facility is equipped with state-of-the-art cleaning technology. Combined with our strict quality control processes, we ensure your items are returned spotless, fresh, and perfectly pressed.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          3. CREATIVE ASYMMETRIC IMAGE GALLERY
      ========================================= */}
      {galleryImages.length > 0 && (
        <section className="bg-white border-y border-slate-200 py-20 md:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div>
                <span className="text-xs font-semibold text-[#f97316] uppercase tracking-widest block mb-2">Visual Showcase</span>
                <h2 className="text-3xl md:text-4xl font-semibold text-[#1A1C4B] tracking-tight">Inside the Facility</h2>
              </div>
              <p className="text-sm text-slate-500 max-w-md font-normal">
                A glimpse into our clean operational spaces, modern machinery, and meticulous handling processes.
              </p>
            </div>

            {/* Creative Asymmetric Grid Layout */}
            {galleryImages.length === 1 && (
              <div className="max-w-4xl mx-auto h-[400px] md:h-[500px] rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                <img src={galleryImages[0] as string} alt="Facility View" className="w-full h-full object-cover" />
              </div>
            )}

            {galleryImages.length === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
                {galleryImages.map((img, idx) => (
                  <div key={idx} className="rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50 h-full">
                    <img src={img as string} alt={`Facility View ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {galleryImages.length === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[400px]">
                <div className="md:col-span-2 rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50 h-full">
                  <img src={galleryImages[0] as string} alt="Facility View 1" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col gap-6 h-full">
                  <div className="flex-1 rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                    <img src={galleryImages[1] as string} alt="Facility View 2" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                    <img src={galleryImages[2] as string} alt="Facility View 3" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            )}

            {galleryImages.length >= 4 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Large Featured Left Image */}
                <div className="md:col-span-7 h-[350px] md:h-[500px] rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                  <img src={galleryImages[0] as string} alt="Facility Feature 1" className="w-full h-full object-cover" />
                </div>

                {/* Stacked Right Column */}
                <div className="md:col-span-5 flex flex-col gap-6">
                  <div className="h-[160px] md:h-[238px] rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                    <img src={galleryImages[1] as string} alt="Facility Feature 2" className="w-full h-full object-cover" />
                  </div>
                  <div className="grid grid-cols-2 gap-6 h-[160px] md:h-[238px]">
                    <div className="rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50 h-full">
                      <img src={galleryImages[2] as string} alt="Facility Feature 3" className="w-full h-full object-cover" />
                    </div>
                    <div className="rounded-sm overflow-hidden border border-slate-200 shadow-sm bg-slate-50 h-full">
                      <img src={galleryImages[3] as string} alt="Facility Feature 4" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </section>
      )}

      {/* =========================================
          4. CORE VALUES GRID
      ========================================= */}
      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold text-[#f97316] uppercase tracking-widest block mb-2">Our Pillars</span>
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
          <h2 className="text-3xl font-semibold tracking-tight mb-4">Experience the Difference.</h2>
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