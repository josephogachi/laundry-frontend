'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

// Interfaces matching your backend structure
interface PricingRule {
  id: number;
  item_name: string;
  pricing_model: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  description: string;
  turnaround_hours: number;
  pricing_rules: PricingRule[];
}

export default function PricingPage() {
  const router = useRouter();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        // Re-using the same endpoint the homepage uses for public services
        const response = await api.get('/services');
        setServices(response.data);
      } catch (err) {
        console.error('Failed to load pricing data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPricing();
  }, []);

  // Helper to make backend strings look pretty (e.g., 'per_piece' -> 'Per Piece')
  const formatModel = (model: string) => {
    return model.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Pricing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full font-sans text-slate-800 bg-slate-50 min-h-screen pb-20">
      
      {/* =========================================
          1. HEADER SECTION
      ========================================= */}
      <section className="bg-[#1a1c4b] pt-20 pb-24 px-4 text-center">
        <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-white/90 text-xs font-bold uppercase tracking-wider mb-6 border border-white/20">
          Our Rates
        </span>
        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">Transparent Pricing</h1>
        <p className="text-indigo-100 max-w-2xl mx-auto text-lg leading-relaxed">
          No hidden fees. Premium laundry and dry cleaning services at competitive rates, perfectly tailored for your lifestyle.
        </p>
      </section>

      {/* =========================================
          2. PRICING TABLES SECTION
      ========================================= */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-12 relative z-10 space-y-8">
        {services.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-slate-100">
            <p className="text-slate-500 font-medium">Our pricing list is currently being updated. Please check back shortly!</p>
          </div>
        ) : (
          services.map(service => (
            <div key={service.id} className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
              
              {/* Service Header */}
              <div className="bg-white border-b border-slate-100 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#1a1c4b]">{service.name}</h2>
                  {service.description && (
                    <p className="text-slate-500 text-sm mt-1.5">{service.description}</p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  {service.turnaround_hours}h Turnaround
                </span>
              </div>

              {/* Pricing Table */}
              <div className="overflow-x-auto">
                {service.pricing_rules && service.pricing_rules.length > 0 ? (
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider font-bold">
                        <th className="p-4 md:p-6 pb-3 pt-4 border-b border-slate-100 w-1/2">Garment / Item</th>
                        <th className="p-4 md:p-6 pb-3 pt-4 border-b border-slate-100 w-1/4">Pricing Model</th>
                        <th className="p-4 md:p-6 pb-3 pt-4 border-b border-slate-100 text-right w-1/4">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {service.pricing_rules.map(rule => (
                        <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 md:px-6 md:py-4 text-sm font-bold text-slate-700">
                            {rule.item_name}
                          </td>
                          <td className="p-4 md:px-6 md:py-4 text-sm">
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md whitespace-nowrap border border-slate-200">
                              {formatModel(rule.pricing_model)}
                            </span>
                          </td>
                          <td className="p-4 md:px-6 md:py-4 text-sm font-black text-[#1a1c4b] text-right tabular-nums">
                            KES {Number(rule.price).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-sm text-slate-400 font-medium bg-slate-50/50">
                    Detailed pricing for this service will be available soon.
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      {/* =========================================
          3. BOTTOM CTA
      ========================================= */}
      <section className="max-w-4xl mx-auto px-4 mt-24 text-center">
        <h3 className="text-2xl font-black text-[#1a1c4b] mb-4">Ready to experience premium care?</h3>
        <p className="text-slate-500 mb-8 max-w-lg mx-auto">Schedule a pickup today or drop off at any of our branches. Our team is ready to assist you.</p>
        <button 
          onClick={() => router.push('/')} 
          className="bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black py-4 px-8 rounded-xl shadow-lg transition-transform hover:-translate-y-1"
        >
          Schedule a Pickup
        </button>
      </section>

    </div>
  );
}