'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

// Interfaces matching your backend structure
interface ServiceCategory {
  id: number;
  name: string;
  description: string;
  image_url?: string;
  turnaround_hours: number;
}

export default function ServicesPage() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get('/services');
        setCategories(response.data);
      } catch (err) {
        console.error('Failed to load services data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  // Dynamic SVG Icon Generator based on Category Name
  const getServiceIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes('iron')) {
      return <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 8V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 4V11"></path></svg>;
    }
    if (lowerName.includes('duvet') || lowerName.includes('bed')) {
      return <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 12V8H6a2 2 0 00-2 2v2m16 0v5M4 12v5m16 0H4m16 0v2M4 17v2m4-2v-4m8 4v-4"></path></svg>;
    }
    if (lowerName.includes('carpet') || lowerName.includes('rug')) {
      return <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>;
    }
    if (lowerName.includes('sofa') || lowerName.includes('upholstery')) {
      return <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 10v4a2 2 0 002 2h10a2 2 0 002-2v-4m-14 0V8a2 2 0 012-2h10a2 2 0 012 2v2m-14 0h14M7 16v2m10-2v2"></path></svg>;
    }
    if (lowerName.includes('dry clean') || lowerName.includes('piece')) {
      return <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>;
    }
    return <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>; 
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Catalog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full font-sans bg-slate-50 min-h-screen pb-24">
      
      {/* =========================================
          1. CREATIVE ABSTRACT HERO SECTION
      ========================================= */}
      <section className="relative bg-[#1a1c4b] pt-28 pb-48 overflow-hidden">
        {/* Abstract Glowing Orbs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/30 rounded-full blur-[100px]"></div>
        <div className="absolute top-10 -right-20 w-[500px] h-[500px] bg-[#ffd500]/10 rounded-full blur-[120px]"></div>
        
        {/* Dot Matrix Overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(white 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-12 bg-white/20"></div>
            <p className="text-[#ffd500] font-black uppercase tracking-[0.2em] text-xs">Our Services</p>
            <div className="h-px w-12 bg-white/20"></div>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1] mb-6 drop-shadow-lg">
            Services That Fit <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffd500] to-yellow-200">Your Needs</span>
          </h1>
          <p className="text-indigo-100/80 max-w-2xl mx-auto text-lg md:text-xl font-medium">
            Premium care tailored for your garments, ensuring they return fresh, clean, and perfectly preserved.
          </p>
        </div>
      </section>

      {/* =========================================
          2. FLOATING CARD GRID (Creative UI)
      ========================================= */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 -mt-32">
        {categories.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-xl p-16 text-center border border-slate-100 max-w-3xl mx-auto">
            <p className="text-slate-500 font-medium text-lg">Our catalog is currently being updated. Please check back shortly!</p>
          </div>
        ) : (
          /* Mobile: Horizontal Snapping Slider | Desktop: 3-Column Grid */
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-8 overflow-x-auto snap-x snap-mandatory pb-12 pt-4 px-4 -mx-4 md:px-0 md:mx-0 [&::-webkit-scrollbar]:hidden">
            
            {categories.map((category) => (
              <div 
                key={category.id} 
                className="min-w-[85vw] sm:min-w-[340px] md:min-w-0 snap-center bg-white rounded-[2rem] shadow-[0_10px_40px_rgb(0,0,0,0.08)] hover:shadow-[0_20px_60px_rgb(26,28,75,0.15)] transition-all duration-500 flex flex-col group relative overflow-visible border border-slate-100"
              >
                
                {/* 
                  Creative Image Cutout 
                  Notice the rounded-br-[5rem] - this gives it that unique architectural/agency feel
                */}
                <div className="h-64 relative w-full overflow-hidden rounded-t-[2rem] rounded-br-[5rem] bg-slate-100 z-10">
                  <img 
                    src={category.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} 
                    alt={category.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  {/* Subtle inner gradient to ground the image */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a1c4b]/40 to-transparent mix-blend-multiply opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>

                {/* 
                  Interactive Tilted Icon Badge 
                  It tilts slightly, then straightens out when you hover the card!
                */}
                <div className="absolute top-[13.5rem] left-8 z-20">
                  <div className="w-16 h-16 bg-[#1a1c4b] border-[4px] border-white rounded-2xl -rotate-6 group-hover:rotate-0 group-hover:-translate-y-1 transition-all duration-300 flex items-center justify-center text-[#ffd500] shadow-xl">
                    {getServiceIcon(category.name)}
                  </div>
                </div>

                {/* Card Text Content */}
                <div className="pt-14 pb-10 px-8 flex flex-col flex-1 relative z-0">
                  <h3 className="text-2xl font-black text-[#1a1c4b] mb-3 group-hover:text-indigo-600 transition-colors">{category.name}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-1">
                    {category.description || 'Premium care tailored for your garments, ensuring they return fresh, clean, and perfectly preserved.'}
                  </p>
                  
                  {/* Styled CTA Link */}
                  <Link 
                    href="/pricing" 
                    className="inline-flex items-center gap-2 text-[#1a1c4b] font-black text-sm tracking-wide group-hover:text-[#ffd500] transition-colors w-fit"
                  >
                    View Pricing
                    <span className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-[#1a1c4b] transition-colors">
                      <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </span>
                  </Link>
                </div>

              </div>
            ))}

          </div>
        )}
      </section>

    </div>
  );
}