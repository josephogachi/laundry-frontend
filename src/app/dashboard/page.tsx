'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Barcode from 'react-barcode';

interface OrderItem {
  quantity: number;
  subtotal: string;
  pricing_rule: {
    item_name: string;
    service_type: {
      name: string;
    };
  };
}

interface Order {
  id: number;
  order_number: string;
  tracking_barcode: string;
  status: string;
  payment_status: string;
  total_amount: string;
  created_at: string;
  items: OrderItem[];
}

interface CustomerProfile {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  loyalty_balance: number;
  referral_code: string;
  email_verified_at: string | null;
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  
  // Data States
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Modals & Overlays
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showWelcomeVerified, setShowWelcomeVerified] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  
  // Verification Resend
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  // Profile Update State
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('customer_token');
    if (!token) {
      router.push('/login');
      return;
    }

    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // Check for Post-Verification Redirect
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('verified') === '1' || urlParams.get('verified') === 'success') {
      setShowWelcomeVerified(true);
      window.history.replaceState(null, '', window.location.pathname);
    }

    const fetchDashboardData = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          api.get('/customer/me'),
          api.get('/customer/orders')
        ]);
        
        const profileData = profileRes.data;
        setCustomer(profileData);
        setOrders(ordersRes.data);
        
        setProfileForm(prev => ({
          ...prev,
          name: profileData.name || '',
          email: profileData.email || '',
          phone: profileData.phone || ''
        }));

        if (profileData.email && !profileData.email_verified_at) {
          setShowVerificationModal(true);
        } else {
          const hasSeenTutorial = localStorage.getItem('freshmark_tutorial_seen');
          if (!hasSeenTutorial) {
            setShowTutorial(true);
          }
        }
      } catch (err) {
        console.error('Failed to load portal data', err);
        localStorage.removeItem('auth_token');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('customer_token');
    localStorage.removeItem('customer_data');
    router.push('/login');
  };

  const copyReferral = () => {
    if (customer?.referral_code) {
      navigator.clipboard.writeText(customer.referral_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    setResendMsg('');
    try {
      await api.post('/customer/email/resend');
      setResendMsg('Verification link generated! Check your email inbox.');
    } catch (err: any) {
      setResendMsg(err.response?.data?.message || 'Failed to resend link. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileMsg({ type: '', text: '' });

    if (profileForm.new_password && profileForm.new_password !== profileForm.new_password_confirmation) {
      setProfileMsg({ type: 'error', text: 'New passwords do not match.' });
      setUpdatingProfile(false);
      return;
    }

    try {
      const response = await api.put('/customer/profile', profileForm);
      setCustomer(response.data.customer);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
      
      setProfileForm(prev => ({ ...prev, current_password: '', new_password: '', new_password_confirmation: '' }));
      
      setTimeout(() => {
        setShowSettings(false);
        setProfileMsg({ type: '', text: '' });
      }, 1500);
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' });
    } finally {
      setUpdatingProfile(false);
    }
  };

  const completeTutorial = () => {
    localStorage.setItem('freshmark_tutorial_seen', 'true');
    setShowTutorial(false);
  };

  const isVerified = !customer?.email || !!customer?.email_verified_at;

  const getProgressStep = (status: string) => {
    const normalized = status.toLowerCase();
    if (normalized === 'received') return 0;
    if (normalized === 'washing') return 1;
    if (normalized === 'drying') return 2;
    if (normalized === 'ironing') return 3;
    if (normalized.includes('ready')) return 4;
    if (normalized === 'delivered') return 5;
    return 0;
  };

  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const completedOrders = orders.filter(o => o.status === 'delivered');

  const tutorialSlides = [
    {
      title: "Welcome to your Dashboard",
      desc: "Manage your laundry needs, track active orders in real-time, and view your loyalty rewards all in one secure place.",
      icon: <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
    },
    {
      title: "Seamless Ordering",
      desc: "Click 'Request Pickup' to schedule a collection. We will pick up your items, clean them professionally, and deliver them back.",
      icon: <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
    },
    {
      title: "Real-time Tracking",
      desc: "Monitor your garments through every stage: from washing and drying to ironing and ready for collection.",
      icon: <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-16">
      
      {/* 1. VERIFICATION MODAL */}
      {showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-xl text-center">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Verify Your Email</h2>
            <p className="text-slate-600 text-sm mb-6">
              Please verify your email address <span className="font-semibold">{customer?.email}</span> to secure your account and enable ordering.
            </p>
            {resendMsg && (
              <div className="mb-6 bg-blue-50 text-blue-700 p-3 rounded-lg text-sm font-medium border border-blue-100">
                {resendMsg}
              </div>
            )}
            <div className="space-y-3">
              <button
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm disabled:opacity-50"
              >
                {resending ? 'Sending...' : 'Resend Verification Link'}
              </button>
              <button
                onClick={() => {
                  setShowVerificationModal(false);
                  if (!localStorage.getItem('freshmark_tutorial_seen')) setShowTutorial(true);
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                Explore Dashboard First
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. WELCOME VERIFIED MODAL */}
      {showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-xl text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Email Verified!</h2>
            <p className="text-slate-600 text-sm mb-8">
              Thank you, {customer?.name}. Your account is fully secured and you can now start scheduling laundry pickups.
            </p>
            <button
              onClick={() => setShowWelcomeVerified(false)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* 3. PROFESSIONAL ONBOARDING TUTORIAL */}
      {showTutorial && !showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-xl text-center">
            <div className="flex justify-center gap-1.5 mb-6">
              {tutorialSlides.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === tutorialStep ? 'bg-blue-600 w-6' : 'bg-slate-200 w-2'}`} />
              ))}
            </div>
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              {tutorialSlides[tutorialStep].icon}
            </div>
            <h3 className="text-lg font-bold mb-2">{tutorialSlides[tutorialStep].title}</h3>
            <p className="text-slate-500 text-sm mb-8 h-12">
              {tutorialSlides[tutorialStep].desc}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={completeTutorial} 
                className="flex-1 py-3 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Skip
              </button>
              <button 
                onClick={() => tutorialStep < tutorialSlides.length - 1 ? setTutorialStep(prev => prev + 1) : completeTutorial()}
                className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                {tutorialStep < tutorialSlides.length - 1 ? 'Next' : 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SECURITY-ENHANCED SETTINGS PANEL */}
      {showSettings && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/20 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Account Settings
              </h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {profileMsg.text && (
                <div className={`p-3 rounded-lg mb-5 text-sm font-medium border ${profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                  {profileMsg.text}
                </div>
              )}
              
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name</label>
                  <input type="text" required maxLength={50} pattern="[a-zA-Z\s]+" title="Letters and spaces only" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number</label>
                  <input type="tel" required maxLength={15} pattern="[0-9\-\+]+" title="Valid phone numbers only" value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address</label>
                  <input type="email" maxLength={100} value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                </div>
                
                <div className="pt-4 mt-2 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-800 mb-3 uppercase tracking-wider">Change Password</h3>
                  <div className="space-y-3">
                    <input type="password" placeholder="Current Password" minLength={6} maxLength={30} value={profileForm.current_password} onChange={e => setProfileForm({...profileForm, current_password: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-all" />
                    <input type="password" placeholder="New Password" minLength={6} maxLength={30} value={profileForm.new_password} onChange={e => setProfileForm({...profileForm, new_password: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-all" />
                    <input type="password" placeholder="Confirm New Password" minLength={6} maxLength={30} value={profileForm.new_password_confirmation} onChange={e => setProfileForm({...profileForm, new_password_confirmation: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-all" />
                  </div>
                </div>

                <button type="submit" disabled={updatingProfile} className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 text-sm">
                  {updatingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. PROFESSIONAL DASHBOARD UI */}
      <header className="bg-slate-900 text-white pt-10 pb-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-slate-400 text-sm font-medium mb-1">Client Portal</p>
            <h1 className="text-3xl font-semibold tracking-tight">Welcome back, {customer?.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            {isVerified ? (
              <button onClick={() => router.push('/dashboard/new')} className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-5 rounded-lg transition-colors flex items-center gap-2 text-sm shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                Request Pickup
              </button>
            ) : (
              <button onClick={() => setShowVerificationModal(true)} className="bg-slate-800 border border-slate-700 text-amber-500 font-medium py-2.5 px-5 rounded-lg text-sm flex items-center gap-2 cursor-not-allowed">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                Verify Email
              </button>
            )}
            <button onClick={() => setShowSettings(true)} className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors border border-slate-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </button>
            <button onClick={handleLogout} className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors border border-slate-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 -mt-12 space-y-6">
        
        {/* STATS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Total Orders</p>
              <p className="text-2xl font-semibold text-slate-900">{orders.length}</p>
            </div>
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Loyalty Points</p>
              <p className="text-2xl font-semibold text-slate-900 tabular-nums">{Number(customer?.loyalty_balance || 0).toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Referral Code</p>
              <div className="flex items-center gap-3">
                <p className="text-xl font-bold tracking-wider text-slate-900">{customer?.referral_code || '------'}</p>
                <button onClick={copyReferral} className="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded transition-colors">
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
            </div>
          </div>
        </div>

        {/* ACTIVE ORDERS */}
        <div className="mt-8">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Active Orders</h2>
          
          {activeOrders.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center border border-slate-200 border-dashed">
              <svg className="w-10 h-10 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
              <p className="font-medium text-slate-900">No active orders</p>
              <p className="text-sm text-slate-500 mt-1">Your ongoing laundry orders will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map(order => (
                <div key={order.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                        Order #{order.order_number}
                      </span>
                      <p className="text-sm font-medium text-slate-900">
                        {order.items?.length || 0} Items • Dropped off {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-semibold text-slate-900 tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded mt-1 inline-block capitalize">
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between relative z-10 max-w-lg mx-auto">
                      {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                        let stepIndex = idx;
                        if (step === 'Ready') stepIndex = 4;
                        const isActive = getProgressStep(order.status) >= stepIndex;
                        return (
                          <div key={step} className="flex flex-col items-center">
                            <div className={`w-4 h-4 rounded-full mb-2 z-10 transition-colors ${isActive ? 'bg-blue-600 ring-4 ring-blue-50' : 'bg-slate-200 ring-4 ring-white'}`}></div>
                            <span className={`text-xs font-medium ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>{step}</span>
                          </div>
                        );
                      })}
                      {/* Progress Line */}
                      <div className="absolute top-2 left-0 w-full h-0.5 bg-slate-100 -z-10"></div>
                      <div 
                        className="absolute top-2 left-0 h-0.5 bg-blue-600 -z-10 transition-all duration-500 ease-out"
                        style={{ width: `${Math.min(100, (getProgressStep(order.status) / 4) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {order.status.includes('ready') && (
                    <div className="p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-slate-600 text-sm">
                        <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Ready for collection. Present barcode at desk.
                      </div>
                      <div className="bg-white p-2 rounded shadow-sm border border-slate-200">
                        <Barcode value={order.tracking_barcode} width={1.5} height={40} fontSize={12} displayValue={true} background="#ffffff" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PAST ORDERS */}
        {completedOrders.length > 0 && (
          <div className="pt-6">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Order History</h2>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {completedOrders.map((order, idx) => (
                <div key={order.id} className={`p-4 flex justify-between items-center hover:bg-slate-50 transition-colors ${idx !== 0 ? 'border-t border-slate-100' : ''}`}>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{order.order_number}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900 text-sm tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mt-0.5 block">Delivered</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}