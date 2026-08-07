'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

// --- Geofencing Logic ---
const SHOP_LOCATION = {
  lat: -1.4706, 
  lng: 36.9660, 
  maxRadiusKm: 8.0 
};

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; 
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

// --- Dynamic Icon Helper for Services ---
const getServiceIcon = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('iron')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 8V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 4V11"></path></svg>;
  if (lowerName.includes('duvet') || lowerName.includes('bed')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 12V8H6a2 2 0 00-2 2v2m16 0v5M4 12v5m16 0H4m16 0v2M4 17v2m4-2v-4m8 4v-4"></path></svg>;
  if (lowerName.includes('carpet')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>;
  if (lowerName.includes('dry clean')) return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>;
  return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>; 
};

// --- Custom Animated Counter Hook ---
const AnimatedNumber = ({ end, decimals = 0, suffix = "" }: { end: number, decimals?: number, suffix?: string }) => {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let startTimestamp: number | null = null;
          const duration = 2000; // 2 seconds
          const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easeProgress = progress * (2 - progress);
            setValue(easeProgress * end);
            if (progress < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  return <span ref={ref}>{value.toFixed(decimals)}{suffix}</span>;
};

export default function HomePage() {
  const router = useRouter();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [siteContent, setSiteContent] = useState<any>({});

  // Form State
  const [pickupDate, setPickupDate] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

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

  const handleDetectLocation = () => {
    setLocating(true);
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported.');
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserCoords({ lat, lng });
        const dist = getDistanceFromLatLonInKm(SHOP_LOCATION.lat, SHOP_LOCATION.lng, lat, lng);
        setDistanceKm(Number(dist.toFixed(2)));
        setLocating(false);
      },
      (error) => {
        setLocationError('Please enable location permissions.');
        setLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userCoords || distanceKm === null) return alert('Verify your location first.');
    if (distanceKm > SHOP_LOCATION.maxRadiusKm) return alert(`Outside delivery zone (${distanceKm}km away).`);
    router.push(`/customer/new-order?date=${pickupDate}&address=${encodeURIComponent(pickupAddress)}&lat=${userCoords.lat}&lng=${userCoords.lng}&dist=${distanceKm}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-[#1a1c4b] font-bold text-sm uppercase tracking-widest">Loading Fresh Mark...</p>
        </div>
      </div>
    );
  }

  const isOutOfZone = distanceKm !== null && distanceKm > SHOP_LOCATION.maxRadiusKm;

  // Selected High-Quality Avatars for Social Proof
  const trustedAvatars = [
    "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=100&h=100&fit=crop",
    "https://images.unsplash.com/photo-1531123897727-8f129e1bf98c?w=100&h=100&fit=crop",
    "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=100&h=100&fit=crop",
    "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=100&h=100&fit=crop"
  ];

  return (
    <div className="w-full font-sans text-slate-800 bg-white overflow-hidden">
      
      {/* Required CSS Animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes floatBike {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        .animate-float { animation: floatBike 4s ease-in-out infinite; }
        
        @keyframes gradientPan {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-pan {
          background-size: 200% 200%;
          animation: gradientPan 6s ease-in-out infinite;
        }
      `}} />

      {/* =========================================
          1. PREMIUM HERO & BOOKING WIDGET
      ========================================= */}
      <section className="relative bg-[#1a1c4b] pt-16 pb-28 lg:pt-24 lg:pb-36">
        {/* Dynamic Background Image from Admin Settings */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-overlay"
          style={{ backgroundImage: `url('${siteContent.hero_media_url || 'https://images.unsplash.com/photo-1582735689146-28114f885be9?q=80&w=2000&auto=format&fit=crop'}')` }}
        ></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[150px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#ffd500]/10 rounded-full blur-[150px] pointer-events-none"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center gap-16 z-10">
          
          <div className="w-full lg:w-1/2 text-center lg:text-left pt-6">
            <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/10 border border-white/20 mb-6 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-[#ffd500] animate-pulse"></span>
              <span className="text-white/90 text-xs font-bold uppercase tracking-wider">Fast & Reliable Laundry</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.05] mb-6 drop-shadow-md">
              Your Clothes, <br className="hidden lg:block"/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffd500] to-yellow-200">Perfectly Clean.</span>
            </h1>
            <p className="text-lg text-indigo-100/90 mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Tap the button, tell us where you are, and we'll handle the rest. Fresh, folded, and delivered straight to your door in Kitengela.
            </p>
            <div className="flex items-center justify-center lg:justify-start gap-4">
              <div className="flex -space-x-3">
                {trustedAvatars.map((src, i) => (
                  <img key={i} src={src} className="w-10 h-10 rounded-full border-2 border-[#1a1c4b] shadow-sm object-cover" alt="Customer" />
                ))}
              </div>
              <p className="text-sm text-indigo-100 font-medium">Trusted by <span className="text-[#ffd500] font-bold">4,500+</span> locals</p>
            </div>
          </div>

          <div className="w-full lg:w-1/2 max-w-lg mx-auto lg:mx-0">
            <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_60px_rgb(0,0,0,0.3)] p-8 border border-white/20 relative">
              <div className="absolute -top-5 -right-5 w-24 h-24 bg-[#ffd500] rounded-full blur-2xl opacity-50"></div>
              
              <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-6">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-[#1a1c4b]">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#1a1c4b] leading-none">Smart Booking</h2>
                  <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-1">Kitengela Delivery Zone</p>
                </div>
              </div>
              
              <form onSubmit={handleOrderSubmit} className="space-y-5">
                <div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={locating}
                    className={`w-full group relative overflow-hidden rounded-2xl p-4 transition-all ${
                      distanceKm !== null 
                        ? isOutOfZone 
                          ? 'bg-red-50 border-2 border-red-200 text-red-700' 
                          : 'bg-emerald-50 border-2 border-emerald-200 text-emerald-800'
                        : 'bg-slate-900 hover:bg-indigo-600 border-2 border-transparent text-white'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-3 relative z-10">
                      {locating ? (
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      ) : distanceKm !== null ? (
                        <span className="font-black">
                          {isOutOfZone ? `Out of Zone (${distanceKm}km) ❌` : `In Range (${distanceKm}km) ✅`}
                        </span>
                      ) : (
                        <>
                          <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ffd500] opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-[#ffd500]"></span></span>
                          <span className="font-bold text-sm tracking-wide">Detect My Location</span>
                        </>
                      )}
                    </div>
                  </button>
                  {locationError && <p className="text-red-500 text-xs mt-2 font-semibold text-center">{locationError}</p>}
                </div>

                <div className="grid grid-cols-1 gap-5">
                  <div className="relative">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Pickup Time</label>
                    <input 
                      type="datetime-local" required
                      className="w-full bg-slate-50 border-0 ring-1 ring-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none text-slate-700 font-bold transition-all"
                      value={pickupDate} onChange={e => setPickupDate(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Address Details</label>
                    <input 
                      type="text" placeholder="e.g. Total Station, House 4B" required
                      className="w-full bg-slate-50 border-0 ring-1 ring-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] outline-none text-slate-700 font-bold transition-all placeholder:font-medium placeholder:text-slate-400"
                      value={pickupAddress} onChange={e => setPickupAddress(e.target.value)}
                    />
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  disabled={isOutOfZone || distanceKm === null}
                  className={`w-full font-black py-4 rounded-2xl transition-all shadow-lg mt-2 text-sm tracking-wide ${isOutOfZone || distanceKm === null ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] hover:-translate-y-0.5'}`}
                >
                  {isOutOfZone ? 'Cannot Deliver Here' : distanceKm === null ? 'Verify Location First' : 'Confirm Pickup Request'}
                </button>
              </form>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================
          2. CREATIVE PROMO BANNER (Classic Ad Style)
      ========================================= */}
      {siteContent.promo_banner_type && siteContent.promo_banner_type !== 'none' && (
        <section className="relative bg-gradient-to-r from-yellow-300 via-[#ffd500] to-amber-400 animate-gradient-pan shadow-md py-7 border-y border-yellow-500/20 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-5 text-center sm:text-left relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path></svg>
              </div>
              <p className="text-[#1a1c4b] font-black text-xl tracking-tight">
                {siteContent.promo_banner_text || "REFER A FRIEND & EARN KES 200 REWARD!"}
              </p>
            </div>
            <button onClick={() => router.push(siteContent.nav_cta_link || '/customer/login')} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white text-sm font-black py-3.5 px-8 rounded-xl transition-all shadow-lg shadow-indigo-900/30 hover:-translate-y-0.5 whitespace-nowrap">
              {siteContent.promo_button_text || "Claim Your Link"}
            </button>
          </div>
        </section>
      )}

      {/* =========================================
          3. CREATIVE DELIVERY SECTION 
      ========================================= */}
      <section className="bg-slate-50 py-20 lg:py-32 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center">
          
          <div className="w-full lg:w-1/2 z-10 mb-12 lg:mb-0 lg:pr-12">
            <span className="inline-block py-1.5 px-4 bg-indigo-100 text-indigo-700 font-black uppercase tracking-widest text-[10px] rounded-full mb-6">Logistics</span>
            <h2 className="text-4xl md:text-5xl font-black text-[#1a1c4b] leading-[1.1] mb-6">
              Lightning Fast <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-[#1a1c4b]">Delivery to You...</span>
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-8 font-medium">
              We know you are busy. That is why our dedicated fleet ensures your garments are picked up and dropped off exactly when you need them. Track your rider in real-time through the customer portal.
            </p>
            <ul className="space-y-4 mb-8">
              {['Same-day collection available', 'Real-time SMS updates', 'Carefully packaged to prevent wrinkles'].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                  <div className="w-6 h-6 rounded-full bg-[#ffd500] flex items-center justify-center text-[#1a1c4b] shrink-0">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full lg:w-1/2 relative min-h-[350px] lg:min-h-[500px] flex items-center justify-center">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#ffd500] rounded-full blur-[80px] opacity-40"></div>
            
            <img 
              src="/delivery-bike.png" 
              alt="Delivery Rider" 
              className="relative z-10 w-full max-w-md object-contain animate-float drop-shadow-2xl"
              onError={(e) => {
                // Fallback graphic if delivery-bike.png isn't uploaded yet
                e.currentTarget.src = "https://images.unsplash.com/photo-1551281691-177b9ce701ce?q=80&w=800&auto=format&fit=crop";
                e.currentTarget.className = "relative z-10 w-full max-w-md object-cover rounded-3xl shadow-2xl transform rotate-3";
              }}
            />
          </div>
        </div>
      </section>

      {/* =========================================
          4. SERVICES CATALOG (Icon Clipping Fixed)
      ========================================= */}
      <section className="bg-white py-24 border-y border-slate-100 relative">
        <div className="absolute right-0 top-0 w-1/3 h-full bg-slate-50/50 -skew-x-12 transform origin-top pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
            <div>
              <span className="text-[#ffd500] font-black uppercase tracking-widest text-[10px] mb-2 block">Our Catalog</span>
              <h2 className="text-4xl font-black text-[#1a1c4b] leading-tight">Services that fit <br/> your lifestyle.</h2>
            </div>
            <Link href="/services" className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors flex items-center gap-2 pb-2">
              View All Services <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </Link>
          </div>

          {/* pt-10 Added here to prevent icons from being clipped by overflow-x-auto */}
          <div className="flex overflow-x-auto gap-6 pt-10 pb-12 snap-x snap-mandatory hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {services.slice(0, 4).map((service) => (
              <div key={service.id} className="min-w-[85vw] sm:min-w-[320px] snap-center bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.1)] transition-shadow duration-300 flex flex-col group relative overflow-visible border border-slate-100">
                
                <div className="h-52 relative w-full overflow-hidden rounded-t-3xl bg-slate-100 z-0">
                  <img src={service.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} alt={service.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a1c4b]/60 to-transparent mix-blend-multiply"></div>
                </div>

                <div className="px-6 relative z-20">
                  <div className="absolute -top-8 left-6 w-14 h-14 bg-[#1a1c4b] border-[3px] border-white rounded-2xl -rotate-6 group-hover:rotate-0 transition-transform duration-300 flex items-center justify-center text-[#ffd500] shadow-lg">
                    {getServiceIcon(service.name)}
                  </div>
                </div>

                <div className="pt-10 pb-8 px-6 flex flex-col flex-1 z-10">
                  <h3 className="text-xl font-black text-[#1a1c4b] mb-2">{service.name}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-2">
                    {service.description || 'Premium care tailored for your garments.'}
                  </p>
                  <Link href="/pricing" className="mt-auto text-sm font-bold text-[#1a1c4b] group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                    See Pricing <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================
          5. LIVE COUNTING STATS SECTION
      ========================================= */}
      <section className="bg-[#1a1c4b] py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(white 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center divide-x-0 lg:divide-x lg:divide-indigo-500/30">
            
            <div className="px-4">
              <div className="w-12 h-12 mx-auto bg-indigo-500/20 rounded-2xl flex items-center justify-center text-[#ffd500] mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <h3 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                <AnimatedNumber end={2} suffix="+" />
              </h3>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest">Years in Business</p>
            </div>

            <div className="px-4">
              <div className="w-12 h-12 mx-auto bg-indigo-500/20 rounded-2xl flex items-center justify-center text-[#ffd500] mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              </div>
              <h3 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                <AnimatedNumber end={500} suffix="+" />
              </h3>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest">Customers Served</p>
            </div>

            <div className="px-4">
              <div className="w-12 h-12 mx-auto bg-indigo-500/20 rounded-2xl flex items-center justify-center text-[#ffd500] mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <h3 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                <AnimatedNumber end={900} suffix="k+" />
              </h3>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest">Orders Completed</p>
            </div>

            <div className="px-4">
              <div className="w-12 h-12 mx-auto bg-indigo-500/20 rounded-2xl flex items-center justify-center text-[#ffd500] mb-4">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
              </div>
              <h3 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                <AnimatedNumber end={4.9} decimals={1} />
              </h3>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest">Google Rating</p>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          6. GOOGLE REVIEWS SLIDER
      ========================================= */}
      <section className="bg-slate-50 py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-[#1a1c4b] mb-4">What Kitengela Says</h2>
            <div className="flex items-center justify-center gap-1 text-[#ffd500]">
              {[1,2,3,4,5].map(i => <svg key={i} className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
            </div>
          </div>

          <div className="flex overflow-x-auto gap-6 pb-12 snap-x snap-mandatory hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {[
              { name: "Sarah M.", text: "Absolutely phenomenal service. They picked up my duvet and suits on Tuesday morning and brought them back Wednesday evening perfectly pressed.", date: "2 weeks ago" },
              { name: "Kevin O.", text: "The app tracking is a lifesaver. I always know exactly where my clothes are. Best dry cleaners in Kitengela hands down.", date: "1 month ago" },
              { name: "Grace W.", text: "I had a stubborn coffee stain on my favorite white dress. They managed to completely remove it without damaging the fabric. Highly recommend!", date: "2 months ago" },
              { name: "David K.", text: "Very professional team. The rider arrived exactly on time for the pickup, and the clothes came back smelling incredibly fresh.", date: "3 weeks ago" },
            ].map((review, i) => (
              <div key={i} className="min-w-[85vw] sm:min-w-[350px] snap-center bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-[#ffd500] mb-4">
                    {[1,2,3,4,5].map(star => <svg key={star} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
                  </div>
                  <p className="text-slate-600 font-medium italic mb-6">"{review.text}"</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                      {review.name.charAt(0)}
                    </div>
                    <span className="font-bold text-[#1a1c4b]">{review.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-4 h-4" alt="Google" />
                    <span className="text-xs text-slate-400">{review.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}