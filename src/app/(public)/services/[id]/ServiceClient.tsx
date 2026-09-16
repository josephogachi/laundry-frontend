'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

// --- Minimalist Icon Set ---
const Icon = {
  ArrowLeft: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="19" y1="12" x2="5" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12 19 5 12 12 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Clock: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Tag: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="7" y1="7" x2="7.01" y2="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Check: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Truck: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="3" width="15" height="13" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="5.5" cy="18.5" r="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18.5" cy="18.5" r="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Home: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="9 22 9 12 15 12 15 22" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

interface PricingRule {
  id: number;
  item_name: string;
  pricing_model: string;
  price: number;
}

interface Service {
  id: number;
  name: string;
  description: string | null;
  long_description: string | null;
  turnaround_time: string;
  image_url: string | null;
  gallery: string[] | null;
  pricing_rules: PricingRule[];
}

export default function ServiceClient({ serviceId }: { serviceId: string }) {
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/services/${serviceId}`); 
        setService(response.data);
      } catch (err) {
        console.error('Failed to fetch service details:', err);
        setError('We could not load the details for this service.');
      } finally {
        setLoading(false);
      }
    };

    if (serviceId) {
      fetchServiceDetails();
    }
  }, [serviceId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F5F7] font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-[#f97316] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-semibold text-xs uppercase tracking-widest">Loading Details...</p>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center bg-[#F4F5F7] font-sans">
        <div className="w-16 h-16 bg-white border border-slate-200 text-slate-400 rounded-sm flex items-center justify-center mb-6 shadow-sm">
          <Icon.Tag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-semibold text-[#1A1C4B] mb-2 tracking-tight">Service Not Found</h2>
        <p className="text-sm text-slate-500 max-w-md mb-8">{error || "The service you are looking for doesn't exist or has been removed."}</p>
        <Link href="/services" className="bg-[#1A1C4B] hover:bg-[#111333] text-white px-8 py-3.5 rounded-sm text-sm font-semibold transition-colors shadow-sm">
          Return to Catalog
        </Link>
      </div>
    );
  }

  // Determine if this is a home-visit service based on keywords
  const serviceNameLower = service.name.toLowerCase();
  const isHomeService = serviceNameLower.includes('sofa') || serviceNameLower.includes('carpet') || serviceNameLower.includes('upholstery');
  
  const ctaText = isHomeService ? 'Schedule Service' : 'Schedule Pickup';
  const CtaIcon = isHomeService ? Icon.Home : Icon.Truck;

  return (
    <div className="w-full font-sans text-slate-800 bg-[#F4F5F7] min-h-screen pb-24">
      
      {/* =========================================
          1. MINIMALIST HERO SECTION
      ========================================= */}
      <section className="bg-white border-b border-slate-200 pt-20 pb-12 md:pt-28 md:pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link href="/services" className="inline-flex items-center gap-2 text-xs font-semibold text-[#f97316] uppercase tracking-widest hover:text-[#ea580c] transition-colors mb-6">
            <Icon.ArrowLeft className="w-4 h-4" /> Back to Catalog
          </Link>
          <h1 className="text-3xl md:text-5xl font-semibold text-[#1A1C4B] tracking-tight mb-4">
            {service.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <Icon.Clock className="w-4 h-4 text-[#f97316]" />
              Standard Turnaround: {service.turnaround_time}
            </span>
          </div>
        </div>
      </section>

      {/* =========================================
          2. SPLIT CONTENT & PRICING
      ========================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          
          {/* LEFT: Service Information & Media */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Main Cover Image */}
            <div className="aspect-[16/9] w-full rounded-sm overflow-hidden bg-slate-100 border border-slate-200 shadow-sm relative">
              {service.image_url ? (
                <img src={service.image_url} alt={service.name} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                  <Icon.Tag className="w-16 h-16 opacity-50" />
                </div>
              )}
            </div>

            {/* Description Section */}
            <div>
              <h2 className="text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-4">Overview</h2>
              {service.description && (
                <p className="text-base text-slate-600 leading-relaxed mb-6 font-medium">
                  {service.description}
                </p>
              )}
              {service.long_description && (
                <div className="text-sm text-slate-500 space-y-4 whitespace-pre-wrap leading-relaxed font-normal">
                  {service.long_description}
                </div>
              )}
            </div>

            {/* Service Guarantee / Quality Markers */}
            <div className="bg-white border border-slate-200 p-6 rounded-sm shadow-sm">
              <h3 className="text-sm font-semibold text-[#1A1C4B] mb-4 uppercase tracking-wider">The FreshMark Standard</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Icon.Check className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-500 leading-relaxed">Fabric-specific treatment protocols to ensure longevity and perfect finish.</p>
                </div>
                <div className="flex items-start gap-3">
                  <Icon.Check className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-500 leading-relaxed">Eco-conscious cleaning solvents that are tough on stains but gentle on skin.</p>
                </div>
              </div>
            </div>

            {/* Gallery Section */}
            {service.gallery && service.gallery.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-6">Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {service.gallery.map((imgUrl, index) => (
                    <div key={index} className="aspect-square rounded-sm overflow-hidden bg-slate-100 border border-slate-200 shadow-sm group">
                      <img 
                        src={imgUrl} 
                        alt={`${service.name} reference ${index + 1}`} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Sticky Pricing Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
              
              <div className="bg-slate-50/50 p-6 border-b border-slate-200">
                <h3 className="text-lg font-semibold text-[#1A1C4B] flex items-center gap-2">
                  <Icon.Tag className="w-5 h-5 text-[#f97316]" />
                  Service Pricing
                </h3>
              </div>

              <div className="p-6">
                {service.pricing_rules && service.pricing_rules.length > 0 ? (
                  <div className="space-y-0">
                    {service.pricing_rules.map((rule, idx) => (
                      <div key={rule.id} className={`py-4 flex justify-between items-center ${idx !== service.pricing_rules.length - 1 ? 'border-b border-slate-100' : ''}`}>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{rule.item_name}</p>
                          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-1">
                            {rule.pricing_model.replace('_', ' ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-semibold text-[#1A1C4B]">
                            KSh {Number(rule.price).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      Pricing varies based on item specifications.<br/>Contact us for a custom quote.
                    </p>
                  </div>
                )}

                <div className="mt-8">
                  <Link 
                    href="/login" 
                    className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold py-3.5 px-6 rounded-sm transition-colors shadow-sm flex items-center justify-center gap-2 text-sm"
                  >
                    {ctaText}
                    <CtaIcon className="w-4 h-4" />
                  </Link>
                  <p className="text-[10px] text-center text-slate-400 font-medium mt-3 uppercase tracking-wider">
                    Secure online booking
                  </p>
                </div>
              </div>
              
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}