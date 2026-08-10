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
      <div className={`min-h-screen flex items-center justify-center bg-white ${jakarta.className}`}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-[3px] border-slate-100 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-[#1a1c4b] font-semibold text-sm">Loading Fresh Mark&hellip;</p>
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
    <div className={`w-full text-slate-800 bg-white overflow-x-hidden ${jakarta.className}`}>

      {/* Required CSS Animation */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes floatBike {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-16px) rotate(1.5deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        .animate-float { animation: floatBike 4s ease-in-out infinite; }
      `}} />

      {/* =========================================
        {/* =========================================
          1. IMMERSIVE MASTERPIECE HERO & BOOKING WIDGET
      ========================================= */}
      <section className="relative bg-[#1a1c4b] pt-24 pb-32 lg:pt-32 lg:pb-44 overflow-hidden">
        {/* Dynamic Background Image Overlay & Atmospheric Glows */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url('${siteContent.hero_media_url || 'https://images.unsplash.com/photo-1582735689146-28114f885be9?q=80&w=2000&auto=format&fit=crop'}')` }}
        ></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-[#ffd500]/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 z-10">

          {/* Left Column: Grand CMS-Driven Typography */}
          <div className="w-full lg:w-7/12 text-center lg:text-left space-y-6">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.08]">
              {siteContent.hero_heading_1 || 'Your clothes,'}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffd500] via-yellow-200 to-amber-300">
                {siteContent.hero_heading_2 || 'perfectly clean.'}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-indigo-100/90 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              {siteContent.hero_description || 'Tap the button, tell us where you are, and we\'ll handle the rest. Fresh, folded, and delivered straight to your door in Kitengela.'}
            </p>
          </div>

          {/* Right Column: Re-imagined Sleek Smart Booking Widget */}
          <div className="w-full lg:w-5/12 max-w-md mx-auto lg:mx-0">
            <div className="bg-white/95 backdrop-blur-xl rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-6 sm:p-8 border border-white/20 relative">
              
              {/* Widget Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-[#1a1c4b] text-[#ffd500] rounded-2xl flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-[#1a1c4b]">Smart Booking</h2>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-0.5">Kitengela Express Service</p>
                  </div>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                  Live Zone
                </span>
              </div>

              {/* Booking Form */}
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                
                {/* Location Detection Button */}
                <div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={locating}
                    className={`w-full rounded-2xl py-4 px-4 transition-all font-bold text-sm shadow-sm flex items-center justify-center gap-2.5 ${
                      distanceKm !== null
                        ? isOutOfZone
                          ? 'bg-red-50 border border-red-200 text-red-700'
                          : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-[#1a1c4b] hover:bg-indigo-900 text-white shadow-indigo-950/20 hover:-translate-y-0.5'
                    }`}
                  >
                    {locating ? (
                      <>
                        <svg className="animate-spin w-5 h-5 text-current" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>Detecting your location...</span>
                      </>
                    ) : distanceKm !== null ? (
                      <>
                        {isOutOfZone ? (
                          <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
                        ) : (
                          <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                        )}
                        <span>
                          {isOutOfZone ? `Outside delivery zone (${distanceKm}km)` : `In service range (${distanceKm}km)`}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ffd500] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#ffd500]"></span>
                        </span>
                        <span>Detect My GPS Location</span>
                      </>
                    )}
                  </button>
                  {locationError && (
                    <p className="text-red-500 text-xs mt-1.5 font-semibold text-center">{locationError}</p>
                  )}
                </div>

                {/* Pickup Time & Address Input Group */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Pickup Time</label>
                    <input
                      type="datetime-local" 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:border-transparent outline-none text-slate-700 font-semibold transition-all"
                      value={pickupDate} 
                      onChange={e => setPickupDate(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Delivery Address</label>
                    <input
                      type="text" 
                      placeholder="e.g. Total Station, House 4B" 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:border-transparent outline-none text-slate-700 font-semibold transition-all placeholder:font-normal placeholder:text-slate-400"
                      value={pickupAddress} 
                      onChange={e => setPickupAddress(e.target.value)}
                    />
                  </div>
                </div>

                {/* Submit CTA Button */}
                <button
                  type="submit"
                  disabled={isOutOfZone || distanceKm === null}
                  className={`w-full font-black py-4 rounded-2xl transition-all text-sm tracking-wide shadow-lg ${
                    isOutOfZone || distanceKm === null 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' 
                      : 'bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] shadow-yellow-500/20 hover:-translate-y-0.5'
                  }`}
                >
                  {isOutOfZone ? 'OUTSIDE DELIVERY ZONE' : distanceKm === null ? 'VERIFY LOCATION TO PROCEED' : 'CONFIRM PICKUP REQUEST'}
                </button>
              </form>

            </div>
          </div>

        </div>
      </section>

      {/* =========================================
     {/* =========================================
        {/* =========================================
          2. DYNAMIC PROMO BANNER (Floating Design)
      ========================================= */}
      {siteContent.promo_banner_type === 'active' && siteContent.promo_banner_image && (
        <section className="relative z-30 w-full -mt-14 sm:-mt-20 md:-mt-28 mb-16 sm:mb-24 pointer-events-none">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pointer-events-auto">
            <Link 
              href={siteContent.promo_banner_link || '/login'}
              className="block w-full relative rounded-2xl md:rounded-3xl shadow-[0_20px_50px_rgb(0,0,0,0.3)] overflow-hidden bg-[#0a0c27] cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_25px_60px_rgb(0,0,0,0.4)] transition-all duration-300 border border-white/10"
            >
              <img 
                src={
                  siteContent.promo_banner_image.startsWith('http') 
                    ? siteContent.promo_banner_image 
                    // CRITICAL: Pointing to the live server storage, not localhost!
                    : `https://api.freshmarkdrycleaners.co.ke/storage/${siteContent.promo_banner_image}`
                } 
                alt="Special Promotion" 
                // CRITICAL: min-h-[120px] prevents the image from becoming a thin sliver on mobile!
                className="w-full h-auto min-h-[120px] sm:min-h-[160px] md:max-h-[280px] object-cover object-center mx-auto block"
                onError={(e) => {
                  console.error("Failed to load banner image:", siteContent.promo_banner_image);
                  e.currentTarget.parentElement!.style.display = 'none';
                }}
              />
            </Link>
          </div>
        </section>
      )}
    

      {/* =========================================
          3. PREMIUM DELIVERY SECTION (White BG, Static Enlarged Bike)
      ========================================= */}
      <section className="bg-white pt-32 lg:pt-48 pb-20 lg:pb-32 overflow-visible relative border-b border-slate-100">
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center gap-16 lg:gap-20">
          
          {/* Left: Enlarged, Static Bike Graphic */}
          <div className="w-full lg:w-[45%] relative flex justify-center lg:justify-start lg:pl-4 z-20">
            {/* Subtle grounding shadow behind the bike */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-slate-100 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
            
            <img 
              src="/delivery-bike.png" 
              alt="Fresh Mark Delivery Rider" 
              className="relative z-10 w-full max-w-lg lg:max-w-[130%] object-contain drop-shadow-[0_30px_50px_rgb(0,0,0,0.25)] scale-110 lg:scale-125 transform-gpu origin-center lg:origin-right"
              onError={(e) => {
                e.currentTarget.src = "https://images.unsplash.com/photo-1551281691-177b9ce701ce?q=80&w=800&auto=format&fit=crop";
                e.currentTarget.className = "relative z-10 w-full max-w-lg object-cover rounded-3xl shadow-2xl transform -rotate-2 scale-100";
              }}
            />
          </div>

          {/* Right: Modern, Editorial-Style Typography & Steps */}
          <div className="w-full lg:w-[55%] z-10 lg:pl-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-6">
              <span className="w-2 h-2 rounded-full bg-[#ffd500]"></span> Logistics & Care
            </div>
            
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
              You stash the dirty. <br/>
              <span className="text-indigo-600">We handle the clean.</span>
            </h2>
            
            <p className="text-slate-500 text-lg leading-relaxed mb-12 font-medium max-w-lg">
              Life is too short to spend your weekends sorting laundry. We’ve optimized our delivery fleet to ensure your garments are picked up, professionally cleaned, and dropped off exactly when you need them.
            </p>
            
            {/* High-End Numbered Steps Layout */}
            <div className="grid gap-10">
              
              <div className="flex gap-6 group cursor-default">
                <h3 className="text-6xl font-black text-slate-100 group-hover:text-[#ffd500] transition-colors duration-500 leading-none select-none">
                  01
                </h3>
                <div className="pt-1">
                  <h4 className="text-xl font-black text-slate-900 mb-2">Tap & Schedule</h4>
                  <p className="text-slate-500 font-medium leading-relaxed max-w-sm">
                    Pick a collection window that works for your schedule right from your phone.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group cursor-default">
                <h3 className="text-6xl font-black text-slate-100 group-hover:text-indigo-500 transition-colors duration-500 leading-none select-none">
                  02
                </h3>
                <div className="pt-1">
                  <h4 className="text-xl font-black text-slate-900 mb-2">Pro Cleaning</h4>
                  <p className="text-slate-500 font-medium leading-relaxed max-w-sm">
                    Handled by fabric experts using zero harsh chemicals. Tough on stains, gentle on threads.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group cursor-default">
                <h3 className="text-6xl font-black text-slate-100 group-hover:text-emerald-400 transition-colors duration-500 leading-none select-none">
                  03
                </h3>
                <div className="pt-1">
                  <h4 className="text-xl font-black text-slate-900 mb-2">Crisp Delivery</h4>
                  <p className="text-slate-500 font-medium leading-relaxed max-w-sm">
                    Returned back to your door folded, fresh, and perfectly ready to wear.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* =========================================
          4. SERVICES CATALOG
      ========================================= */}
      <section className="bg-white py-20 md:py-28 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 gap-4">
            <div>
              <span className="text-[#ffd500] font-bold text-[11px] tracking-wide mb-2 block">Our catalog</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1a1c4b] leading-tight">Services that fit your lifestyle</h2>
            </div>
            <Link href="/services" className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors flex items-center gap-1.5 pb-1 shrink-0">
              View all services <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </Link>
          </div>

          {/* pt-10 keeps the badges (which sit above the card edge) from being clipped by overflow-x-auto */}
          <div className="flex overflow-x-auto gap-5 pt-10 pb-4 snap-x snap-mandatory hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            {services.slice(0, 4).map((service) => (
              <div key={service.id} className="min-w-[85vw] sm:min-w-[320px] snap-center bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.06)] hover:shadow-[0_12px_30px_rgb(0,0,0,0.1)] transition-shadow duration-300 flex flex-col border border-slate-100 overflow-visible group">

                <div className="h-44 relative w-full overflow-hidden rounded-t-2xl bg-slate-100">
                  <img src={service.image_url || 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop'} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />
                </div>

                <div className="px-5 relative">
                  <div className="absolute -top-7 left-5 w-12 h-12 bg-[#1a1c4b] border-[3px] border-white rounded-xl flex items-center justify-center text-[#ffd500] shadow-md">
                    {getServiceIcon(service.name)}
                  </div>
                </div>

                <div className="pt-8 pb-6 px-5 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-[#1a1c4b] mb-1.5">{service.name}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-5 line-clamp-2">
                    {service.description || 'Premium care tailored for your garments.'}
                  </p>
                  <Link href="/pricing" className="mt-auto text-sm font-semibold text-[#1a1c4b] group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                    See pricing <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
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
      <section className="bg-[#1a1c4b] py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(white 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>

        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 text-center lg:divide-x lg:divide-white/10">

            <div className="px-2 lg:px-4">
              <div className="w-11 h-11 mx-auto bg-white/10 rounded-xl flex items-center justify-center text-[#ffd500] mb-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold text-white mb-1 tracking-tight">
                <AnimatedNumber end={2} suffix="+" />
              </h3>
              <p className="text-indigo-200 text-xs font-medium tracking-wide">Years in business</p>
            </div>

            <div className="px-2 lg:px-4">
              <div className="w-11 h-11 mx-auto bg-white/10 rounded-xl flex items-center justify-center text-[#ffd500] mb-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold text-white mb-1 tracking-tight">
                <AnimatedNumber end={500} suffix="+" />
              </h3>
              <p className="text-indigo-200 text-xs font-medium tracking-wide">Customers served</p>
            </div>

            <div className="px-2 lg:px-4">
              <div className="w-11 h-11 mx-auto bg-white/10 rounded-xl flex items-center justify-center text-[#ffd500] mb-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold text-white mb-1 tracking-tight">
                <AnimatedNumber end={900} suffix="k+" />
              </h3>
              <p className="text-indigo-200 text-xs font-medium tracking-wide">Orders completed</p>
            </div>

            <div className="px-2 lg:px-4">
              <div className="w-11 h-11 mx-auto bg-white/10 rounded-xl flex items-center justify-center text-[#ffd500] mb-3">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold text-white mb-1 tracking-tight">
                <AnimatedNumber end={4.9} decimals={1} />
              </h3>
              <p className="text-indigo-200 text-xs font-medium tracking-wide">Google rating</p>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          6. GOOGLE REVIEWS SLIDER
      ========================================= */}
      <section className="bg-slate-50 py-20 md:py-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1a1c4b] mb-3">What Kitengela says</h2>
            <div className="flex items-center justify-center gap-1 text-[#ffd500]">
              {[1,2,3,4,5].map(i => <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
            </div>
          </div>

          <div className="flex overflow-x-auto gap-5 pb-4 snap-x snap-mandatory hide-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            {[
              { name: "Sarah M.", text: "Absolutely phenomenal service. They picked up my duvet and suits on Tuesday morning and brought them back Wednesday evening perfectly pressed.", date: "2 weeks ago" },
              { name: "Kevin O.", text: "The app tracking is a lifesaver. I always know exactly where my clothes are. Best dry cleaners in Kitengela hands down.", date: "1 month ago" },
              { name: "Grace W.", text: "I had a stubborn coffee stain on my favorite white dress. They managed to completely remove it without damaging the fabric. Highly recommend!", date: "2 months ago" },
              { name: "David K.", text: "Very professional team. The rider arrived exactly on time for the pickup, and the clothes came back smelling incredibly fresh.", date: "3 weeks ago" },
            ].map((review, i) => (
              <div key={i} className="min-w-[85vw] sm:min-w-[350px] snap-center bg-white p-6 sm:p-7 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-[#ffd500] mb-3">
                    {[1,2,3,4,5].map(star => <svg key={star} className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>)}
                  </div>
                  <p className="text-slate-600 font-medium mb-6 leading-relaxed">&ldquo;{review.text}&rdquo;</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                      {review.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-[#1a1c4b] text-sm">{review.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-3.5 h-3.5" alt="Google" />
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