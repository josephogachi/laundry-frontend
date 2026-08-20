'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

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

// 1. We move the main logic into a child component
function ServiceDetailsContent() {
  const searchParams = useSearchParams();
  const serviceId = searchParams.get('id'); // Grabs the ID from ?id=...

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
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 font-medium animate-pulse">Loading service details...</p>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <h2 className="text-2xl font-black text-[#1a1c4b] mb-2">Service Not Found</h2>
        <p className="text-slate-600 max-w-md mb-8">{error || "The service you are looking for doesn't exist or has been removed."}</p>
        <Link href="/services" className="bg-[#1a1c4b] text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-900 transition-colors">
          Return to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAFBFF] pb-24">
      {/* 1. HERO SECTION (Main Image) */}
      <div className="relative w-full h-[40vh] min-h-[300px] bg-[#1a1c4b]">
        {service.image_url ? (
          <img 
            src={service.image_url} 
            alt={service.name} 
            className="w-full h-full object-cover opacity-60"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-[#1a1c4b] to-indigo-900"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1c4b] via-[#1a1c4b]/50 to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 max-w-7xl mx-auto">
          <Link href="/services" className="inline-flex items-center gap-2 text-indigo-300 hover:text-white font-bold text-sm mb-4 transition-colors">
            &larr; Back to all services
          </Link>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-2">{service.name}</h1>
          <div className="flex items-center gap-4 text-white/80">
            <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg text-sm font-bold">
              <svg className="w-4 h-4 text-[#ffd500]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Turnaround: {service.turnaround_time}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* 2. MAIN CONTENT (Descriptions & Gallery) */}
        <div className="lg:col-span-2 space-y-12">
          
          <section>
            <h3 className="text-2xl font-black text-[#1a1c4b] mb-4">About this Service</h3>
            {service.description && (
              <p className="text-lg font-medium text-slate-700 mb-6 leading-relaxed">
                {service.description}
              </p>
            )}
            {service.long_description && (
              <div className="text-slate-600 space-y-4 whitespace-pre-wrap leading-relaxed">
                {service.long_description}
              </div>
            )}
          </section>

          {/* Render Gallery Images if they exist */}
          {service.gallery && service.gallery.length > 0 && (
            <section>
              <h3 className="text-2xl font-black text-[#1a1c4b] mb-6">Service Gallery</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {service.gallery.map((imgUrl, index) => (
                  <div key={index} className="aspect-square rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white">
                    <img src={imgUrl} alt={`${service.name} gallery ${index + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* 3. SIDEBAR (Pricing Rules) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-32">
            <h3 className="text-xl font-black text-[#1a1c4b] mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Pricing Details
            </h3>

            {service.pricing_rules && service.pricing_rules.length > 0 ? (
              <div className="space-y-3">
                {service.pricing_rules.map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">{rule.item_name}</p>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">{rule.pricing_model.replace('_', ' ')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-lg text-[#1a1c4b]">
                        KSh {Number(rule.price).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-sm text-slate-500 font-medium">Standard pricing applies.<br/>Contact us for a custom quote.</p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link 
                href="/login" 
                className="w-full flex items-center justify-center gap-2 bg-[#ffd500] hover:bg-[#e6c000] text-[#1a1c4b] font-black py-4 px-6 rounded-2xl transition-all shadow-lg shadow-yellow-500/20 hover:-translate-y-1"
              >
                Schedule Pickup Now
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// 2. Next.js Static Export requirement: Wrap useSearchParams in Suspense
export default function ServiceDetailsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFF]">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    }>
      <ServiceDetailsContent />
    </Suspense>
  );
}