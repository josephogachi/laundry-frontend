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

  const formatModel = (model: string) => {
    return model.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Rates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full font-sans text-slate-800 bg-slate-50 min-h-screen pb-24 overflow-hidden">
      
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
            <p className="text-[#ffd500] font-black uppercase tracking-[0.2em] text-xs">Clear & Transparent</p>
            <div className="h-px w-12 bg-white/20"></div>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1] mb-6 drop-shadow-lg">
            Pricing That Makes <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffd500] to-yellow-200">Perfect Sense</span>
          </h1>
          <p className="text-indigo-100/80 max-w-2xl mx-auto text-lg md:text-xl font-medium">
            No hidden fees. Premium laundry and dry cleaning services at competitive rates, perfectly tailored for your lifestyle.
          </p>
        </div>
      </section>

      {/* =========================================
          2. FLOATING PRICING TABLES
      ========================================= */}
      <section className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 -mt-32 space-y-12">
        {services.length === 0 ? (
          <div className="bg-white rounded-[2rem] shadow-xl p-16 text-center border border-slate-100">
            <p className="text-slate-500 font-medium text-lg">Our pricing list is currently being updated. Please check back shortly!</p>
          </div>
        ) : (
          services.map(service => (
            <div key={service.id} className="bg-white rounded-[2rem] shadow-[0_10px_40px_rgb(0,0,0,0.08)] border border-slate-100 overflow-hidden transform transition-all duration-300 hover:shadow-[0_20px_60px_rgb(26,28,75,0.12)]">
              
              {/* Card Header */}
              <div className="bg-white border-b border-slate-100 p-8 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-10 -mt-10"></div>
                <div className="relative z-10">
                  <h2 className="text-3xl font-black text-[#1a1c4b] tracking-tight">{service.name}</h2>
                  {service.description && (
                    <p className="text-slate-500 text-sm mt-2 font-medium max-w-lg">{service.description}</p>
                  )}
                </div>
                <div className="relative z-10 shrink-0 bg-indigo-50/80 border border-indigo-100 text-indigo-700 px-4 py-2 rounded-xl flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">Turnaround</p>
                    <p className="text-sm font-black leading-none">{service.turnaround_hours} Hours</p>
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                {service.pricing_rules && service.pricing_rules.length > 0 ? (
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-widest font-bold">
                        <th className="px-8 py-5 border-b border-slate-100 w-1/2">Garment / Item</th>
                        <th className="px-8 py-5 border-b border-slate-100 w-1/4">Pricing Model</th>
                        <th className="px-8 py-5 border-b border-slate-100 text-right w-1/4">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {service.pricing_rules.map(rule => (
                        <tr key={rule.id} className="hover:bg-indigo-50/30 transition-colors group">
                          <td className="px-8 py-5 text-base font-bold text-slate-800 group-hover:text-[#1a1c4b] transition-colors">
                            {rule.item_name}
                          </td>
                          <td className="px-8 py-5 text-sm">
                            <span className="text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg whitespace-nowrap tracking-wide">
                              {formatModel(rule.pricing_model)}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <span className="text-sm font-bold text-slate-400 mr-1">KES</span>
                            <span className="text-xl font-black text-[#1a1c4b] tabular-nums">
                              {Number(rule.price).toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-12 text-center text-sm text-slate-400 font-medium bg-slate-50/50">
                    Detailed pricing for this service will be available soon.
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      {/* =========================================
          3. CREATIVE "WHY CHOOSE US" SECTION
      ========================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-32 mb-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-black text-[#1a1c4b]">The Premium Standard</h2>
          <p className="text-slate-500 mt-4 max-w-2xl mx-auto">More than just cleaning. We deliver an experience designed around the longevity of your garments and the convenience of your schedule.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              title: "Eco-Friendly Care",
              desc: "We use non-toxic, biodegradable solvents that are tough on stains but gentle on the planet and your skin.",
              icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 2.25c-5.385 4.362-8.25 8.986-8.25 13.25a8.25 8.25 0 0016.5 0c0-4.264-2.865-8.888-8.25-13.25z" />
            },
            {
              title: "Expert Handling",
              desc: "Every garment is inspected, treated, and hand-finished by professionals trained in delicate fabric care.",
              icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            },
            {
              title: "Doorstep Pickup",
              desc: "Skip the traffic. We collect your laundry directly from your home or office and deliver it back perfectly packaged.",
              icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 14h.01M12 14h.01M16 14h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            },
            {
              title: "Live Order Tracking",
              desc: "Track your garments through every stage of the cleaning process directly from your personalized dashboard.",
              icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            }
          ].map((feature, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">{feature.icon}</svg>
              </div>
              <h3 className="text-xl font-bold text-[#1a1c4b] mb-3">{feature.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================
          4. BOTTOM CTA
      ========================================= */}
      <section className="max-w-4xl mx-auto px-4 text-center mt-12">
        <div className="bg-[#1a1c4b] rounded-3xl p-12 md:p-16 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#ffd500]/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <h3 className="text-3xl font-black text-white mb-4">Ready to experience the best?</h3>
            <p className="text-indigo-100 mb-8 max-w-lg mx-auto">Schedule a pickup today and let our experts handle the rest.</p>
            <button 
              onClick={() => router.push('/')} 
              className="bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black py-4 px-10 rounded-xl shadow-lg transition-transform hover:-translate-y-1"
            >
              Schedule a Pickup
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}