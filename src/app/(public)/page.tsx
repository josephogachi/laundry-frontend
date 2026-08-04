'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

// Interface for the services we will fetch from the admin dashboard
interface PricingRule {
  id: number;
  item_name: string;
  price: string;
}

interface ServiceType {
  id: number;
  name: string;
  description?: string;
  pricing_rules: PricingRule[];
}

export default function HomePage() {
  const router = useRouter();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State to hold the dynamic CMS settings
  const [siteContent, setSiteContent] = useState<any>({});

  // Form State
  const [pickupDate, setPickupDate] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');

  // Fetch live services AND settings simultaneously
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, settingsRes] = await Promise.all([
          api.get('/services'),
          api.get('/settings')
        ]);
        setServices(servicesRes.data);
        setSiteContent(settingsRes.data);
      } catch (err) {
        console.error('Failed to load data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/customer/new-order?date=${pickupDate}&address=${encodeURIComponent(pickupAddress)}`);
  };
if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Decale...</p>
        </div>
      </div>
    );
  }

  
  return (
    <div className="w-full font-sans text-slate-800 bg-white">
      
      {/* =========================================
          1. HERO SECTION (Dark Blue Split Layout)
      ========================================= */}
      <section className="relative bg-[#1a1c4b] pt-12 pb-24 lg:pt-24 lg:pb-32 overflow-hidden">
        {/* Background Image Overlay - Connected to CMS */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-overlay"
          style={{ 
            backgroundImage: `url('${siteContent.hero_media_url || 'https://images.unsplash.com/photo-1582735689146-28114f885be9?q=80&w=2000&auto=format&fit=crop'}')` 
          }}
        ></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center gap-12">
          
          {/* Left: Text Content */}
          <div className="w-full lg:w-7/12 text-center lg:text-left pt-10">
            <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-white/90 text-xs font-bold uppercase tracking-wider mb-6 border border-white/20">
              Premium Laundry Service
            </span>
            {/* Headline - Connected to CMS */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] mb-6">
              {siteContent.hero_headline || (
                <>Better Care For <br className="hidden lg:block"/> Your Clothes</>
              )}
            </h1>
            {/* Subheadline - Connected to CMS */}
            <p className="text-lg text-indigo-100/80 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {siteContent.hero_subheadline || "Schedule a pickup today and get your clothes back fresh, folded, and perfect within 48 hours. Professional cleaning with zero hassle."}
            </p>
            
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-[#ffd500]">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                </div>
                <div className="text-left">
                  <p className="text-white font-bold">4.9/5 Rating</p>
                  <p className="text-indigo-200 text-xs">Happy Customers</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Booking Form Container */}
          <div className="w-full lg:w-5/12 max-w-md mx-auto lg:mx-0">
            <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 relative">
              <div className="absolute -top-4 -right-4 bg-[#ffd500] text-[#1a1c4b] font-black text-xs uppercase tracking-wider py-1 px-3 rounded-full shadow-lg transform rotate-3">
                Fast Pickup
              </div>
              <h2 className="text-2xl font-black text-[#1a1c4b] mb-2">Request Pickup</h2>
              <p className="text-slate-500 text-sm mb-6">Enter your details and we'll collect your laundry today.</p>
              
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Pickup Date & Time</label>
                  <input 
                    type="datetime-local" 
                    required
                    className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none text-slate-700 font-medium transition-shadow"
                    value={pickupDate}
                    onChange={e => setPickupDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Address / Room Number</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Room 302, Decale Palace"
                    required
                    className="w-full border border-slate-200 bg-slate-50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none text-slate-700 font-medium transition-shadow"
                    value={pickupAddress}
                    onChange={e => setPickupAddress(e.target.value)}
                  />
                </div>
                <button type="submit" className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-3.5 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-2">
                  Schedule Now
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </button>
              </form>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================
          2. YELLOW PROMO BANNER (Dynamic Toggle!)
      ========================================= */}
      {siteContent.promo_banner_type && siteContent.promo_banner_type !== 'none' && (
        <section className="bg-[#ffd500] py-4 shadow-inner">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
            <p className="text-[#1a1c4b] font-black text-lg sm:text-xl">
              {siteContent.promo_banner_text || "Earn KES 200 for every friend you refer. Limited offer."}
            </p>
            <button onClick={() => router.push(siteContent.nav_cta_link || '/customer/login')} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white text-sm font-bold py-2.5 px-6 rounded-lg transition-colors whitespace-nowrap shadow-sm">
              {siteContent.promo_button_text || "Get Referral Link"}
            </button>
          </div>
        </section>
      )}

      {/* =========================================
          3. INTRO & HORIZONTAL SERVICES SLIDER
      ========================================= */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Intro Split */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 mb-16 items-start">
          <div className="lg:w-5/12">
            <span className="inline-block py-1 px-3 bg-yellow-100 text-yellow-800 text-[10px] font-black uppercase tracking-widest mb-4">
              Welcome
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#1a1c4b] leading-tight">
              Premium laundry care, tailored for your lifestyle
            </h2>
            <div className="w-12 h-1 bg-[#1a1c4b] mt-6"></div>
          </div>
          <div className="lg:w-7/12 text-slate-500 leading-relaxed">
            <p>
              We understand that your clothes are an investment. Our professional team uses state-of-the-art equipment and eco-friendly solvents to ensure your garments receive the highest level of care. From everyday wear to delicate fabrics, we handle everything with precision so you never have to worry about laundry day again.
            </p>
          </div>
        </div>

        {/* Dynamic Services Horizontal Slider */}
        {loading ? (
          <div className="flex gap-6 overflow-hidden opacity-50">
            {[1, 2, 3].map(i => (
              <div key={i} className="min-w-[300px] h-[250px] bg-slate-100 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory hide-scrollbar">
            {services.map((service, idx) => (
              <div key={service.id} className="min-w-[280px] sm:min-w-[320px] rounded-xl overflow-hidden shadow-lg snap-start group cursor-pointer border border-slate-100 flex flex-col">
                <div className="h-48 bg-slate-200 relative overflow-hidden">
                  <img 
                    src={`https://images.unsplash.com/photo-${['1517677208171-0bc6725a3e60', '1582735689146-28114f885be9', '1612082260656-787034b7fcf5'][idx % 3]}?q=80&w=600&auto=format&fit=crop`}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="bg-[#1a1c4b] p-4 flex items-center gap-3 text-white">
                  <svg className="w-5 h-5 text-[#ffd500]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                  <h3 className="font-bold text-sm tracking-wide">{service.name}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* =========================================
          4. FEATURE SPLIT SECTION
      ========================================= */}
      <section className="bg-slate-50 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          <div className="w-full lg:w-1/2 h-[400px] lg:h-auto relative min-h-[400px]">
            <img 
              src="https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?q=80&w=1200&auto=format&fit=crop" 
              alt="Happy family" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="w-full lg:w-1/2 p-8 lg:p-20 flex flex-col justify-center">
            <span className="inline-block py-1 px-3 bg-yellow-100 text-yellow-800 text-[10px] font-black uppercase tracking-widest mb-4 self-start">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#1a1c4b] leading-tight mb-8">
              With {siteContent.business_name || 'Decale'}, no more hassles & no more worries
            </h2>
            <div className="flex gap-4 mb-6 border-b border-slate-200">
              <button className="pb-2 border-b-2 border-[#1a1c4b] font-bold text-[#1a1c4b] text-sm">Online Payment</button>
              <button className="pb-2 text-slate-400 font-bold text-sm hover:text-slate-600">Quick Pickup</button>
              <button className="pb-2 text-slate-400 font-bold text-sm hover:text-slate-600">48-hr Guarantee</button>
            </div>
            <p className="text-slate-500 leading-relaxed mb-6 text-sm">
              Say goodbye to sorting, washing, and folding. With our streamlined process, you simply schedule a pickup, and we handle the rest. Track your order status in real-time through your personalized dashboard, pay securely via M-Pesa, and receive your clothes perfectly packed and ready for the wardrobe.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          5. STATS SECTION
      ========================================= */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="lg:w-1/3">
            <span className="inline-block py-1 px-3 bg-yellow-100 text-yellow-800 text-[10px] font-black uppercase tracking-widest mb-4">
              Fun Facts
            </span>
            <h2 className="text-3xl font-black text-[#1a1c4b] mb-4">What we did?</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Consistently delivering excellence across all our branches, ensuring every garment looks as good as new.
            </p>
          </div>
          <div className="lg:w-2/3 grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
            <div>
              <p className="text-4xl font-black text-[#1a1c4b] mb-1">4500</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Orders Completed</p>
            </div>
            <div>
              <p className="text-4xl font-black text-[#1a1c4b] mb-1">16k</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Items Washed</p>
            </div>
            <div>
              <p className="text-4xl font-black text-[#1a1c4b] mb-1">3</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Branches</p>
            </div>
            <div>
              <p className="text-4xl font-black text-[#1a1c4b] mb-1">100%</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          6. BOTTOM INFO BLOCKS
      ========================================= */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: '💬', title: 'Free Consultation', desc: 'Not sure how to treat a stain? Our experts provide free advice.' },
          { icon: '📍', title: 'Find a Branch', desc: 'Drop off at our physical locations effortlessly.' },
          { icon: '📋', title: 'Get a Quote', desc: 'Transparent pricing for bulk commercial or hotel laundry needs.' },
          { icon: '⭐', title: 'Loyalty Rewards', desc: 'Earn points on every order and unlock massive discounts.' },
        ].map((block, idx) => (
          <div key={idx} className={`p-10 ${idx % 2 === 0 ? 'bg-[#1a1c4b]' : 'bg-[#151740]'} text-white border-r border-white/5 last:border-0`}>
            <div className="w-12 h-12 bg-[#ffd500] rounded-lg flex items-center justify-center text-2xl mb-6 shadow-lg shadow-black/20">{block.icon}</div>
            <h3 className="text-lg font-bold mb-3">{block.title}</h3>
            <p className="text-indigo-200/70 text-sm leading-relaxed">{block.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}