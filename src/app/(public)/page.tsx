'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import api from '@/lib/api';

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

  // Trigger Promo Modal after 60 seconds (1 minute) if active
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
    <div className={`w-full text-slate-800 bg-[#FAFBFF] overflow-x-hidden ${jakarta.className}`}>

      {/* Required CSS Animations for Floating 3D Elements */}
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

      {/* =========================================
          PROMO MODAL (Strict 500x500 Square, 1 Min Delay)
      ========================================= */}
      {showPromoModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-[500px] h-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setShowPromoModal(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-colors"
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

      {/* =========================================
          1. IMMERSIVE SAAS-STYLE HERO SECTION
      ========================================= */}
      <section className="relative min-h-[85vh] lg:min-h-[90vh] pt-24 pb-32 flex items-center overflow-hidden">
        
        {/* Soft Pastel Blurred Background Blobs */}
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] max-w-[600px] bg-amber-100/50 rounded-full blur-[100px] -translate-y-1/4 translate-x-1/4 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] max-w-[500px] bg-indigo-100/50 rounded-full blur-[100px] translate-y-1/4 -translate-x-1/4 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-pink-50/30 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-8 z-10">
          
          {/* Left Content: Typography Managed From Admin */}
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
                <span className="font-bold text-[#1a1c4b]">0700 123 456</span>
              </div>
            </div>
          </div>

          {/* Right Content: The Transparent Image & Floating Cards */}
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

            {/* FLOATING CARD 1: Targeted Strategies / Live Tracking */}
            <div className="absolute top-[15%] left-[5%] md:left-[10%] z-30 animate-float-1 hidden sm:flex items-center gap-3 bg-white/80 backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl border border-white">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <span className="font-bold text-[#1a1c4b] text-sm whitespace-nowrap">Express Turnaround</span>
            </div>

            {/* FLOATING CARD 2: Analytics / Active User */}
            <div className="absolute bottom-[20%] left-[5%] lg:-left-[5%] z-30 animate-float-2 bg-white/80 backdrop-blur-md p-4 rounded-3xl shadow-xl border border-white text-center flex flex-col items-center">
              <div className="relative w-16 h-16 flex items-center justify-center mb-2">
                <svg className="w-full h-full transform -rotate-90 absolute" viewBox="0 0 36 36">
                  <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                  <path strokeDasharray="95, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#ffd500" strokeWidth="3" className="drop-shadow-sm" />
                </svg>
                <span className="font-black text-[#1a1c4b] text-sm relative z-10">4.9</span>
              </div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">User Rating</span>
            </div>

            {/* FLOATING CARD 3: Profile / Delivery Map */}
            <div className="absolute top-[25%] right-[0%] lg:-right-[10%] z-30 animate-float-3 bg-white/80 backdrop-blur-md p-4 rounded-[24px] shadow-xl border border-white w-40 hidden md:block">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-amber-200 rounded-full overflow-hidden shrink-0">
                  <img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=100&h=100&fit=crop" alt="Rider" className="w-full h-full object-cover"/>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1a1c4b]">David K.</h4>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase">Rider On Way</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg py-2 flex items-center justify-center transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path></svg>
                </button>
                <button className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg py-2 flex items-center justify-center transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          2. THE "HANGING" CLASSIC BOOKING WIDGET
      ========================================= */}
      <section id="booking-form" className="relative z-40 max-w-6xl mx-auto px-4 sm:px-6 -mt-20 md:-mt-28 mb-16 md:mb-24">
        <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(26,28,75,0.06)] p-6 lg:p-8 border border-slate-100 relative overflow-hidden">
          
          {/* Subtle Top Border Gradient */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500"></div>
          
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-5">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            </div>
            <div>
              <h2 className="text-xl font-black text-[#1a1c4b] leading-tight">Schedule Service</h2>
              <p className="text-xs font-bold text-slate-400 mt-0.5">Kitengela Express Delivery</p>
            </div>
          </div>

          <form onSubmit={handleOrderSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-end">
            
            {/* Location Button */}
            <div className="w-full relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Your Location</label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className={`w-full rounded-xl py-3 px-4 transition-all font-bold text-sm border flex items-center justify-center gap-2 h-[52px] ${
                  distanceKm !== null
                    ? isOutOfZone
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                {locating ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-current" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span>Detecting...</span>
                  </>
                ) : distanceKm !== null ? (
                  <>
                    {isOutOfZone ? (
                      <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    ) : (
                      <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    )}
                    <span className="truncate">{isOutOfZone ? `Outside (${distanceKm}km)` : `In Range (${distanceKm}km)`}</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    <span className="truncate">Detect Location</span>
                  </>
                )}
              </button>
            </div>

            {/* Pickup Time */}
            <div className="w-full relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Pickup Time</label>
              <div className="absolute inset-y-0 left-0 bottom-0 pl-3.5 pt-[28px] flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <input
                type="datetime-local" 
                required
                className="w-full pl-11 bg-slate-50 border border-slate-200 rounded-xl pr-4 py-3 h-[52px] text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 font-bold transition-all shadow-sm"
                value={pickupDate} 
                onChange={e => setPickupDate(e.target.value)}
              />
            </div>

            {/* Address */}
            <div className="w-full relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Delivery Address</label>
              <div className="absolute inset-y-0 left-0 bottom-0 pl-3.5 pt-[28px] flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
              </div>
              <input
                type="text" 
                placeholder="Total Station, House 4B" 
                required
                className="w-full pl-11 bg-slate-50 border border-slate-200 rounded-xl pr-4 py-3 h-[52px] text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 font-bold transition-all shadow-sm placeholder:font-medium placeholder:text-slate-400"
                value={pickupAddress} 
                onChange={e => setPickupAddress(e.target.value)}
              />
            </div>

            {/* Submit */}
            <div className="w-full">
              <button
                type="submit"
                disabled={isOutOfZone || distanceKm === null}
                className={`w-full font-bold rounded-xl h-[52px] transition-all text-sm tracking-wide shadow flex items-center justify-center gap-2 ${
                  isOutOfZone || distanceKm === null 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-slate-200' 
                    : 'bg-[#1a1c4b] hover:bg-indigo-900 text-white shadow-indigo-900/20 hover:-translate-y-0.5'
                }`}
              >
                {isOutOfZone ? 'UNAVAILABLE' : distanceKm === null ? 'VERIFY LOCATION' : 'CONFIRM REQUEST'}
                {!isOutOfZone && distanceKm !== null && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>}
              </button>
            </div>

          </form>
          {locationError && (
            <p className="text-red-500 text-xs mt-3 font-bold text-center w-full">{locationError}</p>
          )}
        </div>
      </section>

      {/* =========================================
          3. INFOGRAPHIC DELIVERY SECTION
      ========================================= */}
      <section className="bg-white pb-20 lg:pb-32 overflow-hidden border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                
                {/* Left: Animated Motorbike GIF Container */}
                <div className="relative flex justify-center items-center py-10">
                    <div className="absolute w-72 h-72 bg-indigo-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse"></div>
                    <div className="relative z-10 w-full max-w-md">
                        {siteContent.delivery_gif ? (
                            <img 
                                src={siteContent.delivery_gif.startsWith('http') ? siteContent.delivery_gif : `https://api.freshmarkdrycleaners.co.ke/storage/${siteContent.delivery_gif}`} 
                                alt="Delivery Process Animation" 
                                className="w-full h-auto object-contain drop-shadow-xl"
                            />
                        ) : (
                            <div className="w-full aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center text-slate-400 font-medium">
                                [Upload Motorbike GIF in CMS]
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Infographic Steps */}
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest mb-4">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                      Smart Operations
                    </div>
                    <h2 className="text-3xl md:text-4xl font-black text-[#1a1c4b] mb-10 tracking-tight">How Our Delivery Works</h2>
                    
                    <div className="relative space-y-8 before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-indigo-100 before:via-indigo-200 before:to-indigo-50">
                        
                        {/* Step 1 */}
                        <div className="relative flex items-center gap-6 md:justify-center">
                            <div className="hidden md:block md:w-1/2 md:text-right md:pr-10">
                                <h4 className="text-lg font-black text-[#1a1c4b]">Request a Pickup</h4>
                                <p className="text-slate-500 mt-1 text-sm font-medium">Use the form to schedule a convenient time.</p>
                            </div>
                            <div className="z-10 flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-200 shrink-0 border-4 border-white">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
                            </div>
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 w-full md:hidden">
                                <h4 className="text-lg font-black text-[#1a1c4b]">Request a Pickup</h4>
                                <p className="text-slate-500 mt-1 text-sm font-medium">Use the form to schedule a convenient time.</p>
                            </div>
                            <div className="hidden md:block md:w-1/2 md:pl-10"></div>
                        </div>

                        {/* Step 2 */}
                        <div className="relative flex items-center gap-6 md:justify-center">
                            <div className="hidden md:block md:w-1/2 md:pr-10"></div>
                            <div className="z-10 flex items-center justify-center w-12 h-12 rounded-full bg-indigo-500 text-white shadow-lg shadow-indigo-200 shrink-0 border-4 border-white">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
                            </div>
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 w-full md:w-1/2 md:pl-10 md:bg-transparent md:border-none md:p-0">
                                <h4 className="text-lg font-black text-[#1a1c4b]">We Collect</h4>
                                <p className="text-slate-500 mt-1 text-sm font-medium">Our rider arrives at your doorstep to collect the items.</p>
                            </div>
                        </div>

                        {/* Step 3 */}
                        <div className="relative flex items-center gap-6 md:justify-center">
                            <div className="hidden md:block md:w-1/2 md:text-right md:pr-10">
                                <h4 className="text-lg font-black text-[#1a1c4b]">Expert Cleaning</h4>
                                <p className="text-slate-500 mt-1 text-sm font-medium">Your items are processed safely using premium products.</p>
                            </div>
                            <div className="z-10 flex items-center justify-center w-12 h-12 rounded-full bg-indigo-400 text-white shadow-lg shadow-indigo-200 shrink-0 border-4 border-white">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            </div>
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 w-full md:hidden">
                                <h4 className="text-lg font-black text-[#1a1c4b]">Expert Cleaning</h4>
                                <p className="text-slate-500 mt-1 text-sm font-medium">Your items are processed safely using premium products.</p>
                            </div>
                            <div className="hidden md:block md:w-1/2 md:pl-10"></div>
                        </div>

                        {/* Step 4 */}
                        <div className="relative flex items-center gap-6 md:justify-center">
                            <div className="hidden md:block md:w-1/2 md:pr-10"></div>
                            <div className="z-10 flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-200 shrink-0 border-4 border-white">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                            </div>
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 w-full md:w-1/2 md:pl-10 md:bg-transparent md:border-none md:p-0">
                                <h4 className="text-lg font-black text-[#1a1c4b]">Delivered Fresh</h4>
                                <p className="text-slate-500 mt-1 text-sm font-medium">Clean, folded, and delivered right back to your location.</p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
      </section>
      {/* =========================================
          4. SERVICES CATALOG (Popping over Dark Background)
      ========================================= */}
      <section 
        className="relative py-24 md:py-32 bg-fixed bg-center bg-cover border-y border-[#0a0c27]"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1545173168-9f1947eebb7f?q=80&w=2000&auto=format&fit=crop')" }}
      >
        <div className="absolute inset-0 bg-[#0a0c27]/90 backdrop-blur-sm"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
            <div>
              <span className="text-amber-400 font-bold text-[11px] uppercase tracking-widest mb-2 block">Our catalog</span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Services for your lifestyle</h2>
            </div>
            <Link href="/services" className="text-white font-bold hover:text-amber-400 transition-colors flex items-center gap-1.5 pb-1 shrink-0 bg-white/10 px-5 py-2.5 rounded-xl border border-white/20 hover:bg-white/20">
              View all services <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </Link>
          </div>

          <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            {services.slice(0, 4).map((service) => (
              <div key={service.id} className="min-w-[85vw] sm:min-w-[320px] snap-center bg-white rounded-3xl shadow-2xl transition-transform duration-300 flex flex-col overflow-visible group hover:-translate-y-2">

                <div className="h-48 relative w-full overflow-hidden rounded-t-3xl bg-slate-100 p-2">
                  <img src={service.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} alt={service.name} className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500 ease-out" />
                  
                  {/* Floating Icon inside image area */}
                  <div className="absolute -bottom-6 right-6 w-14 h-14 bg-[#1a1c4b] rounded-2xl flex items-center justify-center text-white shadow-xl border-4 border-white group-hover:-translate-y-2 transition-transform duration-300">
                    {getServiceIcon(service.name)}
                  </div>
                </div>

                <div className="pt-10 pb-8 px-6 flex flex-col flex-1">
                  <h3 className="text-xl font-black text-[#1a1c4b] mb-2">{service.name}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-2">
                    {service.description || 'Premium care tailored for your garments.'}
                  </p>
                  <Link href="/pricing" className="mt-auto text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1.5">
                    See pricing 
                    <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================
          5. LIVE COUNTING STATS
      ========================================= */}
      <section className="bg-white py-16 md:py-20 relative border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 text-center lg:divide-x lg:divide-slate-100">

            <div className="px-2 lg:px-4">
              <h3 className="text-4xl sm:text-5xl font-black text-[#1a1c4b] mb-2 tracking-tight">
                <AnimatedNumber end={2} suffix="+" />
              </h3>
              <p className="text-slate-500 text-xs font-bold tracking-widest uppercase">Years in business</p>
            </div>

            <div className="px-2 lg:px-4">
              <h3 className="text-4xl sm:text-5xl font-black text-indigo-600 mb-2 tracking-tight">
                <AnimatedNumber end={500} suffix="+" />
              </h3>
              <p className="text-slate-500 text-xs font-bold tracking-widest uppercase">Customers served</p>
            </div>

            <div className="px-2 lg:px-4">
              <h3 className="text-4xl sm:text-5xl font-black text-[#1a1c4b] mb-2 tracking-tight">
                <AnimatedNumber end={900} suffix="k+" />
              </h3>
              <p className="text-slate-500 text-xs font-bold tracking-widest uppercase">Orders completed</p>
            </div>

            <div className="px-2 lg:px-4">
              <h3 className="text-4xl sm:text-5xl font-black text-amber-500 mb-2 tracking-tight flex justify-center items-end gap-1">
                <AnimatedNumber end={4.9} decimals={1} />
                <svg className="w-6 h-6 mb-1 text-amber-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
              </h3>
              <p className="text-slate-500 text-xs font-bold tracking-widest uppercase">Google rating</p>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          6. GOOGLE REVIEWS SLIDER
      ========================================= */}
      <section className="bg-[#FAFBFF] py-20 md:py-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-[#1a1c4b] tracking-tight mb-4">Loved by Kitengela</h2>
            <div className="flex items-center justify-center gap-1.5 text-amber-500">
              {[1,2,3,4,5].map(i => <svg key={i} className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
            </div>
          </div>

          <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            {[
              { name: "Sarah M.", text: "Absolutely phenomenal service. They picked up my duvet and suits on Tuesday morning and brought them back Wednesday evening perfectly pressed.", date: "2 weeks ago" },
              { name: "Kevin O.", text: "The app tracking is a lifesaver. I always know exactly where my clothes are. Best dry cleaners in Kitengela hands down.", date: "1 month ago" },
              { name: "Grace W.", text: "I had a stubborn coffee stain on my favorite white dress. They managed to completely remove it without damaging the fabric. Highly recommend!", date: "2 months ago" },
              { name: "David K.", text: "Very professional team. The rider arrived exactly on time for the pickup, and the clothes came back smelling incredibly fresh.", date: "3 weeks ago" },
            ].map((review, i) => (
              <div key={i} className="min-w-[85vw] sm:min-w-[400px] snap-center bg-white p-8 rounded-3xl shadow-[0_10px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between transition-transform hover:-translate-y-1">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[1,2,3,4,5].map(star => <svg key={star} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
                  </div>
                  <p className="text-slate-600 font-medium text-lg mb-8 leading-relaxed">&ldquo;{review.text}&rdquo;</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm shrink-0">
                      {review.name.charAt(0)}
                    </div>
                    <span className="font-black text-[#1a1c4b] text-sm">{review.name}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-4 h-4" alt="Google" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{review.date}</span>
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