'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import api from '@/lib/api';
import PublicLayoutWrapper from '@/components/PublicLayoutWrapper';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

interface ServiceCategory {
  id: number;
  name: string;
  description: string;
  image_url?: string;
  turnaround_time?: string;
  turnaround_hours?: number;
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
      return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 8V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 4V11"></path></svg>;
    }
    if (lowerName.includes('duvet') || lowerName.includes('bed')) {
      return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12V8H6a2 2 0 00-2 2v2m16 0v5M4 12v5m16 0H4m16 0v2M4 17v2m4-2v-4m8 4v-4"></path></svg>;
    }
    if (lowerName.includes('carpet') || lowerName.includes('rug')) {
      return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>;
    }
    if (lowerName.includes('sofa') || lowerName.includes('upholstery')) {
      return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10v4a2 2 0 002 2h10a2 2 0 002-2v-4m-14 0V8a2 2 0 012-2h10a2 2 0 012 2v2m-14 0h14M7 16v2m10-2v2"></path></svg>;
    }
    if (lowerName.includes('dry clean') || lowerName.includes('piece')) {
      return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>;
    }
    return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>; 
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-[#FAFBFF] ${jakarta.className}`}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-[3px] border-slate-200 border-t-orange-500 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-[10px] tracking-widest uppercase">Loading Catalog...</p>
        </div>
      </div>
    );
  }

  return (
    <PublicLayoutWrapper>
      <div className={`w-full bg-[#FAFBFF] min-h-screen pb-32 overflow-x-hidden ${jakarta.className}`}>
        
        {/* HERO SECTION */}
        <section className="relative pt-28 pb-32 md:pt-36 md:pb-48 bg-[#0a0c27] overflow-hidden">
          <div className="absolute inset-0 opacity-[0.15] bg-[url('https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c27]/95 to-[#10202e]/90 backdrop-blur-sm"></div>
          
          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 text-center">
            <span className="inline-block bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest px-5 py-2 rounded-full mb-6 shadow-sm">
              Our Services
            </span>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight mb-6">
              Wide Variety of <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Garment Services</span>
            </h1>
            
            <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
              Experience the pinnacle of fabric care. We deliver the knowledge and capability to optimize every garment, ensuring they return fresh, clean, and perfectly preserved.
            </p>
          </div>
        </section>

        {/* OVERLAPPING CARD GRID */}
        <section className="relative z-20 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 -mt-16 md:-mt-24">
          {categories.length === 0 ? (
            <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(26,28,75,0.06)] p-16 text-center border border-slate-100 max-w-3xl mx-auto">
              <svg className="w-16 h-16 text-slate-200 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
              <h3 className="text-2xl font-black text-[#1a1c4b] mb-2">Catalog Update in Progress</h3>
              <p className="text-slate-500 font-medium">Our services are currently being refreshed. Please check back shortly!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-24 pt-8">
              {categories.map((category, index) => (
                <div key={category.id} className="group flex flex-col relative h-full">
                  
                  {/* Top Image Box */}
                  <Link href={`/services/${category.id}`} className="w-full h-72 overflow-hidden rounded-[1.5rem] bg-slate-100 shadow-md block">
                    <img 
                      src={category.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} 
                      alt={category.name}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  </Link>

                  {/* Overlapping White Box */}
                  <div className="relative bg-white mx-4 sm:mx-6 -mt-20 p-8 rounded-[1.25rem] shadow-[0_15px_40px_rgb(0,0,0,0.06)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.12)] border border-slate-50 flex flex-col flex-1 z-10 transition-shadow duration-300">
                    
                    {/* Floating Orange Badge */}
                    <div className="absolute -top-7 right-6 w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center text-white border-4 border-white shadow-md transition-transform group-hover:-translate-y-1">
                      {getServiceIcon(category.name)}
                    </div>
                    
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-orange-500 text-[10px] font-black uppercase tracking-widest block">
                        Category {index + 1 < 10 ? `0${index + 1}` : index + 1}
                      </span>
                      {(category.turnaround_time || category.turnaround_hours) && (
                        <span className="bg-slate-50 text-slate-400 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border border-slate-100">
                          {category.turnaround_time || `${category.turnaround_hours}hr Turnaround`}
                        </span>
                      )}
                    </div>
                    
                    <Link href={`/services/${category.id}`}>
                      <h3 className="text-2xl font-black text-[#1a1c4b] mb-4 leading-tight hover:text-orange-500 transition-colors">
                        {category.name}
                      </h3>
                    </Link>
                    
                    <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-1 line-clamp-3">
                      {category.description || 'Premium care tailored for your garments, ensuring they return fresh, clean, and perfectly preserved.'}
                    </p>
                    
                    {/* Dynamic Link to Dedicated Service Page */}
                    <Link 
                      href={`/services/${category.id}`} 
                      className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-orange-500 bg-orange-50 hover:bg-orange-100 px-5 py-3 rounded-xl w-max transition-colors"
                    >
                      View Details & Pricing 
                      <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </Link>
                  </div>

                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </PublicLayoutWrapper>
  );
}