'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import api from '@/lib/api';
import PublicLayoutWrapper from '@/components/PublicLayoutWrapper';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });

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
  if (lowerName.includes('iron')) return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 8V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 4V11"></path></svg>;
  if (lowerName.includes('duvet') || lowerName.includes('bed')) return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12V8H6a2 2 0 00-2 2v2m16 0v5M4 12v5m16 0H4m16 0v2M4 17v2m4-2v-4m8 4v-4"></path></svg>;
  if (lowerName.includes('carpet')) return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>;
  if (lowerName.includes('dry clean')) return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>;
  return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>;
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
          const duration = 2000;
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
  
  // Promo Modal State
  const [showPromoModal, setShowPromoModal] = useState(false);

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

  // Trigger Promo Modal after 60 seconds
  useEffect(() => {
    if (siteContent.promo_banner_type === 'active' && siteContent.promo_banner_image && !loading) {
      const timer = setTimeout(() => setShowPromoModal(true), 60000);
      return () => clearTimeout(timer);
    }
  }, [siteContent, loading]);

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
      <div className={`min-h-screen flex items-center justify-center bg-[#FAFBFF] ${jakarta.className}`}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-[3px] border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-semibold text-sm tracking-widest uppercase">Loading Experience...</p>
        </div>
      </div>
    );
  }

  const isOutOfZone = distanceKm !== null && distanceKm > SHOP_LOCATION.maxRadiusKm;

  return (
    
      <div className={`w-full overflow-x-hidden ${jakarta.className}`}>

        {/* CSS Animations */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes float1 {
            0% { transform: translateY(0px) ease-in-out; }
            50% { transform: translateY(-15px) ease-in-out; }
            100% { transform: translateY(0px) ease-in-out; }
          }
          @keyframes float2 {
            0% { transform: translateY(0px) ease-in-out; }
            50% { transform: translateY(-10px) ease-in-out; }
            100% { transform: translateY(0px) ease-in-out; }
          }
          @keyframes float3 {
            0% { transform: translateY(0px) rotate(0deg) ease-in-out; }
            50% { transform: translateY(-20px) rotate(2deg) ease-in-out; }
            100% { transform: translateY(0px) rotate(0deg) ease-in-out; }
          }
          .animate-float-1 { animation: float1 4s infinite; }
          .animate-float-2 { animation: float2 5s infinite; animation-delay: 1s; }
          .animate-float-3 { animation: float3 6s infinite; animation-delay: 0.5s; }
        `}} />

       {/* PROMO MODAL */}
{showPromoModal && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
    <div className="relative w-full max-w-[480px] aspect-square bg-white rounded-none shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
      <button 
        onClick={() => setShowPromoModal(false)}
        className="absolute top-3 right-3 z-10 w-9 h-9 bg-black/40 hover:bg-black/60 text-white rounded-none flex items-center justify-center transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
      <Link href={siteContent.promo_banner_link || '/login'} onClick={() => setShowPromoModal(false)} className="block w-full h-full">
        <img 
          src={siteContent.promo_banner_image?.startsWith('http') ? siteContent.promo_banner_image : `https://api.freshmarkdrycleaners.co.ke/storage/${siteContent.promo_banner_image}`} 
          alt="Special Promotion" 
          className="w-full h-full object-cover"
        />
      </Link>
    </div>
  </div>
)}

        {/* 1. HERO SECTION */}
        <section className="relative min-h-[85vh] lg:min-h-[90vh] pt-24 pb-32 flex items-center overflow-hidden bg-[#FAFBFF]">
          
          <div className="absolute top-0 right-0 w-[50vw] h-[50vw] max-w-[600px] bg-amber-100/50 rounded-full blur-[100px] -translate-y-1/4 translate-x-1/4 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] max-w-[500px] bg-indigo-100/50 rounded-full blur-[100px] translate-y-1/4 -translate-x-1/4 pointer-events-none"></div>
          
          <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-8 z-10">
            
            <div className="w-full lg:w-1/2 text-center lg:text-left pt-10 lg:pt-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-sm border border-slate-100 mb-6">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <span className="text-xs font-bold text-slate-500 tracking-wide">{siteContent.hero_preheading || 'Boost Your Routine'}</span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl lg:text-[4.5rem] font-black text-[#1a1c4b] leading-[1.1] tracking-tight mb-6">
                {siteContent.hero_heading_1 || 'Versatile App For'} <br className="hidden sm:block" />
                <span className="relative">
                  {siteContent.hero_heading_2 || 'Smart Laundry'}
                  <svg className="absolute -bottom-2 left-0 w-full h-3 text-amber-400" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                </span>
              </h1>
              
              <p className="text-lg text-slate-500 font-medium mb-10 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                {siteContent.hero_description || 'We handle the dirty work. Schedule a pickup, track your delivery, and enjoy fresh, folded laundry delivered straight to your door in Kitengela.'}
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button 
                  onClick={() => document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full sm:w-auto bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-4 px-8 rounded-2xl shadow-[0_10px_30px_rgba(26,28,75,0.2)] transition-all hover:-translate-y-1"
                >
                  Schedule Pickup
                </button>
                <div className="flex items-center gap-3 px-4 py-2">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                  </div>
                  <span className="font-bold text-[#1a1c4b]">0729 998 509</span>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-1/2 relative h-[450px] lg:h-[600px] flex items-center justify-center">
              <img 
                src="/lady-transparent.png" 
                alt="Happy Customer" 
                className="relative z-20 h-full w-auto object-contain drop-shadow-[0_30px_50px_rgba(0,0,0,0.15)]"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop&bg=transparent";
                  e.currentTarget.className = "relative z-20 h-[80%] rounded-full object-cover shadow-2xl";
                }}
              />

              {/* Floating Metric 1 - Express Turnaround (Now scaled dynamically so it's always visible!) */}
              <div className="absolute top-[10%] left-[-2%] sm:left-[10%] z-30 animate-float-1 flex items-center gap-2 sm:gap-3 bg-white/90 backdrop-blur-md px-3 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl shadow-xl border border-white scale-75 sm:scale-100 origin-left">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <span className="font-bold text-[#1a1c4b] text-xs sm:text-sm whitespace-nowrap">Express Turnaround</span>
              </div>

              {/* Floating Metric 2 - Rating (Now perfectly positioned for mobile & desktop) */}
              <div className="absolute bottom-[10%] left-[-5%] sm:-left-[5%] z-30 animate-float-2 bg-white/90 backdrop-blur-md p-3 sm:p-4 rounded-[1rem] sm:rounded-3xl shadow-xl border border-white text-center flex flex-col items-center scale-90 sm:scale-100">
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-1 sm:mb-2">
                  <svg className="w-full h-full transform -rotate-90 absolute" viewBox="0 0 36 36">
                    <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                    <path strokeDasharray="95, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f97316" strokeWidth="3" className="drop-shadow-sm" />
                  </svg>
                  <span className="font-black text-[#1a1c4b] text-xs sm:text-sm relative z-10">4.9</span>
                </div>
                <span className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest">User Rating</span>
              </div>

              {/* Floating Metric 3 - Rider Tracking (Now visible on small screens!) */}
              <div className="absolute top-[35%] sm:top-[25%] right-[-5%] sm:-right-[10%] z-30 animate-float-3 bg-white/90 backdrop-blur-md p-3 sm:p-4 rounded-xl sm:rounded-[24px] shadow-xl border border-white w-32 sm:w-40 scale-75 sm:scale-100 origin-right">
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-amber-200 rounded-full overflow-hidden shrink-0">
                    <img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=100&h=100&fit=crop" alt="Rider" className="w-full h-full object-cover"/>
                  </div>
                  <div>
                    <h4 className="text-[10px] sm:text-xs font-bold text-[#1a1c4b]">David K.</h4>
                    <p className="text-[8px] sm:text-[9px] text-slate-500 font-semibold uppercase tracking-wider">Rider On Way</p>
                  </div>
                </div>
                <div className="flex gap-1.5 sm:gap-2">
                  <button className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-[#1a1c4b] rounded-md sm:rounded-lg py-1.5 sm:py-2 flex items-center justify-center transition-colors">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path></svg>
                  </button>
                  <button className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 rounded-md sm:rounded-lg py-1.5 sm:py-2 flex items-center justify-center transition-colors">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 2. THE BOOKING WIDGET (Classic Professional, Solid Dark Blue, High Visibility Fields) */}
        <section id="booking-form" className="relative z-40 max-w-5xl mx-auto px-4 sm:px-6 -mt-12 md:-mt-16 mb-16 md:mb-24">
          
          <div className="bg-[#1A1C4B] rounded-md shadow-2xl p-6 md:p-8 relative overflow-hidden border border-[#2e3176]">
            
            {/* Header Section */}
            <div className="relative z-10 flex items-center gap-3 mb-6 border-b border-[#2e3176] pb-4">
              <div className="w-10 h-10 bg-white/5 border border-white/10 text-[#f97316] rounded-sm flex items-center justify-center shrink-0 shadow-sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white tracking-tight">Schedule Pickup</h2>
                <p className="text-[10px] font-semibold text-[#f97316] uppercase tracking-wider mt-0.5">Kitengela Express Service</p>
              </div>
            </div>

            <form onSubmit={handleOrderSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end relative z-10">
              
              {/* Location Detection Button */}
              <div className="w-full">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Your Location</label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={locating}
                  className={`w-full rounded-sm px-4 transition-colors font-medium text-sm border flex items-center justify-center gap-2.5 h-[42px] shadow-sm ${
                    distanceKm !== null
                      ? isOutOfZone
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {locating ? (
                    <>
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f97316] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#f97316]"></span>
                      </span>
                      <span>Locating...</span>
                    </>
                  ) : distanceKm !== null ? (
                    <>
                      {isOutOfZone ? (
                        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                      ) : (
                        <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      )}
                      <span className="truncate">{isOutOfZone ? `Out of Zone (${distanceKm}km)` : `In Range (${distanceKm}km)`}</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                      <span className="truncate">Detect Location</span>
                    </>
                  )}
                </button>
              </div>

              {/* Pickup Time Input */}
              <div className="w-full relative">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Pickup Time</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="1.5"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6l4 2"></path></svg>
                  </div>
                  <input
                    type="datetime-local" 
                    required
                    className="w-full pl-9 bg-white border border-slate-200 rounded-sm px-3 h-[42px] text-sm focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] outline-none text-slate-900 font-medium shadow-sm transition-colors"
                    value={pickupDate} 
                    onChange={e => setPickupDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Address Input */}
              <div className="w-full relative">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Delivery Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                  </div>
                  <input
                    type="text" 
                    placeholder="Total Station, House 4B" 
                    required
                    className="w-full pl-9 bg-white border border-slate-200 rounded-sm px-3 h-[42px] text-sm focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] outline-none text-slate-900 font-medium shadow-sm placeholder:text-slate-400 transition-colors"
                    value={pickupAddress} 
                    onChange={e => setPickupAddress(e.target.value)}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="w-full">
                <button
                  type="submit"
                  disabled={isOutOfZone || distanceKm === null}
                  className={`w-full font-semibold uppercase tracking-wider text-xs rounded-sm h-[42px] transition-colors flex items-center justify-center gap-2 shadow-sm ${
                    isOutOfZone || distanceKm === null 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                      : 'bg-[#f97316] hover:bg-[#ea580c] text-white border border-[#f97316]'
                  }`}
                >
                  {isOutOfZone ? 'Service Unavailable' : distanceKm === null ? 'Verify Location' : 'Confirm Request'}
                  {!isOutOfZone && distanceKm !== null && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>}
                </button>
              </div>

            </form>
            
            {/* Creative Professional Notification for Out of Zone */}
            {isOutOfZone && distanceKm !== null && (
              <div className="mt-5 p-4 bg-[#f97316]/10 border border-[#f97316]/20 rounded-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-2 relative z-10">
                <svg className="text-[#f97316] w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <div>
                  <h4 className="text-sm font-semibold text-white">Location Outside Service Area</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Thank you for your interest! Currently, our Express pickup service is optimized for a strict operational radius to maintain efficiency. Your location is detected at <strong className="text-white">{distanceKm}km</strong> away, which falls outside this zone. You are welcome to drop off your items directly at our store location.
                  </p>
                </div>
              </div>
            )}

            {/* Standard Location Error Fallback */}
            {locationError && !isOutOfZone && (
              <p className="text-red-400 text-xs font-medium mt-4 text-center w-full relative z-10 flex items-center justify-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="1.5"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4M12 16h.01"/></svg>
                {locationError}
              </p>
            )}
          </div>
        </section>

        {/* 3. INFOGRAPHIC DELIVERY SECTION (Classic Premium) */}
        <section className="relative bg-white py-20 lg:py-32 overflow-hidden border-b border-slate-100">
          
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="fm-float-slow absolute -top-16 left-[6%] w-44 h-44 sm:w-64 sm:h-64 rounded-full bg-[#1a1c4b]/5 blur-[80px]" />
            <div className="fm-float-med absolute top-1/3 right-[2%] w-52 h-52 sm:w-80 sm:h-80 rounded-full bg-orange-500/5 blur-[100px]" />
            <div className="fm-float-fast absolute bottom-0 left-[18%] w-36 h-36 sm:w-52 sm:h-52 rounded-full bg-amber-400/10 blur-[80px]" />
          </div>

          <style>{`
            @keyframes fmFloatY {
              0%, 100% { transform: translateY(0px) scale(1); }
              50% { transform: translateY(-16px) scale(1.04); }
            }
            .fm-float-slow { animation: fmFloatY 10s ease-in-out infinite; }
            .fm-float-med  { animation: fmFloatY 7.5s ease-in-out infinite; }
            .fm-float-fast { animation: fmFloatY 5.5s ease-in-out infinite; }
            @media (prefers-reduced-motion: reduce) {
              .fm-float-slow, .fm-float-med, .fm-float-fast { animation: none; }
            }
          `}</style>

          <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              
              <div className="relative flex justify-center items-center order-1 h-[350px] sm:h-[450px] lg:h-[600px] w-full">
                <div aria-hidden="true" className="fm-float-slow absolute w-64 h-64 sm:w-96 sm:h-96 rounded-full border-[3px] border-dashed border-orange-200/60" />
                
                <div className="relative z-10 w-full h-full max-w-lg lg:max-w-xl flex items-center justify-center">
                  {siteContent.delivery_gif ? (
                    <img
                      src={siteContent.delivery_gif.startsWith('http') ? siteContent.delivery_gif : `https://api.freshmarkdrycleaners.co.ke/storage/${siteContent.delivery_gif}`}
                      alt="Rider delivering freshly cleaned laundry"
                      className="w-full h-full object-contain drop-shadow-[0_20px_50px_rgba(26,28,75,0.15)] transform hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-3/4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-slate-400 font-bold text-sm text-center px-6 shadow-inner">
                      <svg className="w-12 h-12 mb-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      [Upload Motorbike GIF in CMS]
                    </div>
                  )}
                </div>
              </div>

              <div className="order-2 lg:pl-10">
                <span className="inline-flex items-center gap-2 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-6 shadow-sm">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  Smart Operations
                </span>

                <h2 className="text-3xl sm:text-4xl font-black text-[#1a1c4b] mb-4 tracking-tight">
                  How Our Delivery Works
                </h2>
                <p className="text-slate-500 font-medium text-base mb-10 max-w-md leading-relaxed">
                  Every pickup runs on one seamless cycle, from start to fresh finish. Watch the process unfold.
                </p>

                <ol className="relative space-y-8 sm:space-y-10">
                  <div aria-hidden="true" className="absolute left-7 sm:left-8 top-3 bottom-3 w-px bg-gradient-to-b from-slate-200 via-slate-200 to-orange-400/50" />

                  {[
                    { percent: 25, color: '#1a1c4b', title: 'Request a Pickup', desc: 'Use the form to schedule a convenient time.', icon: <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> },
                    { percent: 50, color: '#3b82f6', title: 'We Collect', desc: 'Our rider arrives at your doorstep to collect the items.', icon: <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7a3 3 0 116 0M6 7h12l-1.2 13H7.2L6 7z"></path></svg> },
                    { percent: 75, color: '#f59e0b', title: 'Expert Cleaning', desc: 'Your items are processed safely using premium products.', icon: <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="8" cy="16" r="2.2" strokeWidth="2"></circle><circle cx="14" cy="9" r="1.6" strokeWidth="2"></circle><circle cx="17" cy="15" r="1.2" strokeWidth="2"></circle></svg> },
                    { percent: 100, color: '#f97316', title: 'Delivered Fresh', desc: 'Clean, folded, and delivered right back to your location.', icon: <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 11l9-8 9 8M5 10v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V10"></path></svg> },
                  ].map((step, i) => (
                    <li key={step.title} className="relative flex items-start gap-5 sm:gap-6 group">
                      <div
                        className="relative z-10 shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-md transform group-hover:scale-110 transition-transform duration-300"
                        style={{ background: `conic-gradient(from -90deg, ${step.color} ${step.percent}%, #f1f5f9 ${step.percent}% 100%)` }}
                      >
                        <div className="absolute inset-[3px] bg-white rounded-full flex items-center justify-center text-[#1a1c4b] transition-colors duration-300 group-hover:text-orange-500">
                          {step.icon}
                        </div>
                        <span
                          className="absolute -bottom-1 -right-1 bg-white rounded-full px-2 py-0.5 text-[9px] font-black shadow-md border border-slate-50"
                          style={{ color: step.color }}
                        >
                          {step.percent}%
                        </span>
                      </div>
                      
                      <div className="pt-1 sm:pt-2">
                        <span className="text-[10px] font-black tracking-widest uppercase block mb-1" style={{ color: step.color }}>
                          Step {i + 1} of 4
                        </span>
                        <h4 className="text-lg sm:text-xl font-black text-[#1a1c4b]">{step.title}</h4>
                        <p className="text-slate-500 mt-1 text-sm font-medium leading-relaxed max-w-sm">{step.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

            </div>
          </div>
        </section>
        

        {/* 4. PREMIUM STATS SECTION (Classic Professional Glass Design) */}
        <section className="relative py-16 md:py-24 bg-[#1A1C4B] overflow-hidden">
          <div className="absolute inset-0 opacity-[0.12] bg-[url('https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A1C4B]/95 to-[#1A1C4B]/80 backdrop-blur-sm"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-md p-6 min-w-[240px] flex-1 hover:bg-white/10 transition-colors shadow-sm">
                <div className="text-[#f97316] shrink-0">
                  <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                    <AnimatedNumber end={2} suffix="+" />
                  </h3>
                  <p className="text-slate-300 text-[11px] sm:text-xs font-medium uppercase tracking-wider mt-0.5">Years in business</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-md p-6 min-w-[240px] flex-1 hover:bg-white/10 transition-colors shadow-sm">
                <div className="text-[#f97316] shrink-0">
                  <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                    <AnimatedNumber end={500} suffix="+" />
                  </h3>
                  <p className="text-slate-300 text-[11px] sm:text-xs font-medium uppercase tracking-wider mt-0.5">Customers served</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-md p-6 min-w-[240px] flex-1 hover:bg-white/10 transition-colors shadow-sm">
                <div className="text-[#f97316] shrink-0">
                  <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                    <AnimatedNumber end={900} suffix="+" />
                  </h3>
                  <p className="text-slate-300 text-[11px] sm:text-xs font-medium uppercase tracking-wider mt-0.5">Orders completed</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-md p-6 min-w-[240px] flex-1 hover:bg-white/10 transition-colors shadow-sm">
                <div className="text-[#f97316] shrink-0">
                  <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight flex items-end gap-1">
                    <AnimatedNumber end={4.9} decimals={1} />
                  </h3>
                  <p className="text-slate-300 text-[11px] sm:text-xs font-medium uppercase tracking-wider mt-0.5">Google rating</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 5. SERVICES SECTION (Clean Overlapping Card Design) */}
        <section className="relative py-24 md:py-32 bg-white overflow-hidden">
          <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 opacity-5 pointer-events-none">
            <svg width="200" height="400" viewBox="0 0 100 200" fill="none"><path d="M50 0L100 50L50 100L0 50L50 0ZM50 100L100 150L50 200L0 150L50 100Z" fill="#f97316"/></svg>
          </div>
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 opacity-5 pointer-events-none">
            <svg width="200" height="400" viewBox="0 0 100 200" fill="none"><path d="M50 0L100 50L50 100L0 50L50 0ZM50 100L100 150L50 200L0 150L50 100Z" fill="#0ea5e9"/></svg>
          </div>

          <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
            
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-block bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 shadow-sm">
                Our Services
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1a1c4b] tracking-tight mb-4">
                Wide Variety of Garment Services
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed max-w-lg mx-auto">
                Freshmark dry cleaning services deliver the knowledge & opportunity to optimize every fabric. Get full service.
              </p>
            </div>

            <div className="flex overflow-x-auto gap-8 pb-12 snap-x snap-mandatory hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
              {services.slice(0, 4).map((service, index) => (
                <div key={service.id} className="group flex flex-col relative min-w-[85vw] sm:min-w-[340px] snap-center">
                  
                  <div className="w-full h-64 overflow-hidden rounded-t-[1.5rem] bg-slate-100">
                    <img 
                      src={service.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} 
                      alt={service.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                  </div>

                  <div className="relative bg-white mx-5 -mt-16 p-7 rounded-[1.25rem] shadow-[0_15px_40px_rgb(0,0,0,0.06)] border border-slate-50 z-10 flex flex-col flex-1">
                    
                    <div className="absolute -top-7 right-6 w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center text-white border-4 border-white shadow-md transition-transform group-hover:-translate-y-1">
                      {getServiceIcon(service.name)}
                    </div>
                    
                    <span className="text-orange-500 text-[10px] font-black uppercase tracking-widest mb-2 block">
                      Service {['One', 'Two', 'Three', 'Four'][index] || 'Plus'}
                    </span>
                    
                    <h3 className="text-xl font-black text-[#1a1c4b] mb-3 leading-tight">{service.name}</h3>
                    
                    <p className="text-slate-500 text-xs leading-relaxed mb-6 line-clamp-3 flex-1">
                      {service.description || 'Premium care tailored for your garments, optimizing fabric lifespan.'}
                    </p>
                    
                    <Link href={`/services/${service.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-500 bg-orange-50 hover:bg-orange-100 px-5 py-2.5 rounded-lg w-max transition-colors">
                      View Details 
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </Link>
                  </div>

                </div>
              ))}
            </div>

            <div className="text-center mt-4">
              <Link href="/services" className="inline-flex items-center gap-2 text-[#1a1c4b] font-bold bg-white border-2 border-slate-200 hover:border-[#1a1c4b] px-8 py-3.5 rounded-xl transition-all shadow-sm">
                View All Services
              </Link>
            </div>

          </div>
        </section>
        
        {/* GOOGLE REVIEWS SLIDER (Classic Premium) */}
        <section className="bg-white py-24 md:py-32 relative overflow-hidden">
          
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-orange-500/5 rounded-full blur-[120px] pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
            
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <span className="inline-block bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4 shadow-sm">
                Real Customer Stories
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1a1c4b] tracking-tight mb-4">
                Loved by Kitengela
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed max-w-lg mx-auto mb-6">
                Don't just take our word for it. See what our community has to say about the Freshmark experience.
              </p>
              
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-black text-[#1a1c4b]">4.9</span>
                <div className="flex items-center gap-1 text-orange-500">
                  {[1,2,3,4,5].map(i => <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
                </div>
              </div>
            </div>

            <div className="flex overflow-x-auto gap-6 pb-12 pt-4 snap-x snap-mandatory hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
              {[
                { name: "Sarah M.", text: "Absolutely phenomenal service. They picked up my duvet and suits on Tuesday morning and brought them back Wednesday evening perfectly pressed.", date: "2 weeks ago" },
                { name: "Kevin O.", text: "The app tracking is a lifesaver. I always know exactly where my clothes are. Best dry cleaners in Kitengela hands down.", date: "1 month ago" },
                { name: "Grace W.", text: "I had a stubborn coffee stain on my favorite white dress. They managed to completely remove it without damaging the fabric. Highly recommend!", date: "2 months ago" },
                { name: "David K.", text: "Very professional team. The rider arrived exactly on time for the pickup, and the clothes came back smelling incredibly fresh.", date: "3 weeks ago" },
              ].map((review, i) => (
                <div 
                  key={i} 
                  className="group relative min-w-[85vw] sm:min-w-[340px] snap-center bg-white p-7 rounded-[1.5rem] shadow-[0_15px_40px_rgb(0,0,0,0.06)] hover:shadow-[0_25px_60px_rgb(26,28,75,0.12)] border border-slate-50 flex flex-col justify-between transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                >
                  <svg className="absolute -top-4 -right-4 w-32 h-32 text-slate-50/80 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 pointer-events-none" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>

                  <div className="relative z-10">
                    <div className="flex items-center gap-1 text-orange-500 mb-5">
                      {[1,2,3,4,5].map(star => <svg key={star} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
                    </div>
                    <p className="text-slate-600 font-medium text-sm mb-8 leading-relaxed">
                      &ldquo;{review.text}&rdquo;
                    </p>
                  </div>
                  
                  <div className="relative z-10 flex items-center justify-between border-t border-slate-100 pt-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#1a1c4b] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md ring-2 ring-white">
                        {review.name.charAt(0)}
                      </div>
                      <span className="font-black text-[#1a1c4b] text-sm">{review.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-3.5 h-3.5" alt="Google" />
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{review.date}</span>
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