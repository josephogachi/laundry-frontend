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
  const [settings, setSettings] = useState<any>({});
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

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('verified') === '1' || urlParams.get('verified') === 'success') {
      setShowWelcomeVerified(true);
      window.history.replaceState(null, '', window.location.pathname);
    }

    const fetchData = async () => {
      try {
        const [profileRes, ordersRes, settingsRes] = await Promise.all([
          api.get('/customer/me'),
          api.get('/customer/orders'),
          api.get('/settings').catch(() => ({ data: {} }))
        ]);
        
        const profileData = profileRes.data;
        setCustomer(profileData);
        setOrders(ordersRes.data);
        setSettings(settingsRes.data || {});
        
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

    fetchData();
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
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
      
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
      title: "Welcome to FreshMark Portal",
      desc: "Manage all your laundry needs, track garments in real-time, and unlock exclusive rewards effortlessly.",
      badge: "Getting Started"
    },
    {
      title: "Schedule Doorstep Pickups",
      desc: "Tap the request button anytime. We will collect your items right from your door and handle the cleaning professionally.",
      badge: "Convenient Service"
    },
    {
      title: "Live Order Tracking",
      desc: "Follow your clothes transparently through every stage—from Washing and Drying to Ironing and Ready states.",
      badge: "Real-Time Updates"
    },
    {
      title: "Earn Loyalty & Referrals",
      desc: "Earn loyalty points on every single order, and share your unique referral code with friends to enjoy shared bonuses!",
      badge: "Rewards Program"
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Loading Portal...</p>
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
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/30 rounded-full blur-[100px]"></div>
        <div className="absolute top-10 -right-20 w-[500px] h-[500px] bg-[#ffd500]/10 rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(white 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-12 bg-white/20"></div>
            <p className="text-[#ffd500] font-black uppercase tracking-[0.2em] text-xs">Customer Portal Hub</p>
            <div className="h-px w-12 bg-white/20"></div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-[1.1] mb-6 drop-shadow-lg">
            Welcome back, <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffd500] to-yellow-200">{customer?.name}</span>
          </h1>
          <p className="text-indigo-100/80 max-w-xl mx-auto text-base md:text-lg font-medium mb-8">
            Manage your active laundry pickups, track live garment statuses, and check your rewards.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            {isVerified ? (
              <button onClick={() => router.push('/new-order')} className="bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black py-3.5 px-8 rounded-xl shadow-lg transition-transform hover:-translate-y-1 text-sm tracking-wide">
                Request Pickup Now
              </button>
            ) : (
              <button onClick={() => setShowVerificationModal(true)} className="bg-amber-400 hover:bg-amber-500 text-[#1a1c4b] font-black py-3.5 px-8 rounded-xl shadow-lg transition-transform hover:-translate-y-1 text-sm tracking-wide flex items-center gap-2">
                Verify Email to Order
              </button>
            )}
            <button onClick={() => setShowSettings(true)} className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black py-3.5 px-8 rounded-xl backdrop-blur-md transition-all text-sm tracking-wide">
              Profile Settings
            </button>
            <button onClick={handleLogout} className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-200 font-black py-3.5 px-6 rounded-xl transition-all text-sm tracking-wide">
              Sign Out
            </button>
          </div>
        </div>
      </section>

      {/* =========================================
          2. FLOATING DASHBOARD METRICS & CONTENT
      ========================================= */}
      <section className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 -mt-24 space-y-12">
        
        {/* STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Orders</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black">📦</div>
            </div>
            <p className="text-3xl font-black text-[#1a1c4b] tabular-nums">{orders.length}</p>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Loyalty Balance</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">⭐</div>
            </div>
            <p className="text-3xl font-black text-[#1a1c4b] tabular-nums">
              {Number(customer?.loyalty_balance || 0).toLocaleString()} <span className="text-sm font-bold text-slate-400">pts</span>
            </p>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">Referral Code</span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-black">🎁</div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xl font-black text-[#1a1c4b] font-mono">{customer?.referral_code || '------'}</p>
              <button onClick={copyReferral} className="text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 py-1.5 rounded-lg transition-colors">
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
            </div>
          </div>
        </div>

        {/* ACTIVE ORDERS SECTION */}
        <div className="bg-white rounded-[2rem] shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 p-8 md:p-10 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-6">
            <h2 className="text-2xl font-black text-[#1a1c4b] tracking-tight">Active Laundry Orders</h2>
            <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-xl">{activeOrders.length} In Progress</span>
          </div>

          {activeOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              No active orders right now. Schedule a pickup to get started!
            </div>
          ) : (
            <div className="space-y-6">
              {activeOrders.map(order => (
                <div key={order.id} className="border border-slate-200 rounded-2xl p-6 hover:border-indigo-300 transition-colors bg-white">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                      <span className="text-xs font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg uppercase tracking-wider inline-block mb-2">
                        {order.order_number}
                      </span>
                      <p className="text-lg font-black text-[#1a1c4b]">{order.items?.length || 0} Garments/Items</p>
                      <p className="text-xs text-slate-400">Submitted on {new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-left md:text-right">
                      <span className="text-xs font-black text-amber-600 uppercase tracking-widest block">{order.status.replace(/_/g, ' ')}</span>
                      <p className="text-xl font-black text-[#1a1c4b] tabular-nums mt-0.5">KES {Number(order.total_amount).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <div className="flex justify-between mb-3 relative z-10 px-2">
                      {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                        let stepIndex = idx;
                        if (step === 'Ready') stepIndex = 4;
                        const isActive = getProgressStep(order.status) >= stepIndex;
                        return (
                          <div key={step} className="flex flex-col items-center">
                            <div className={`w-4 h-4 rounded-full mb-1 border-2 transition-all ${isActive ? 'bg-indigo-600 border-indigo-200' : 'bg-slate-200 border-transparent'}`}></div>
                            <span className={`text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-[#1a1c4b]' : 'text-slate-400'}`}>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="relative h-1.5 bg-slate-200 rounded-full mx-4">
                      <div 
                        className="absolute top-0 left-0 h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (getProgressStep(order.status) / 4) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {order.status.includes('ready') && (
                    <div className="mt-6 p-6 border border-dashed border-emerald-200 bg-emerald-50/50 rounded-xl flex flex-col items-center justify-center text-center">
                      <p className="text-xs font-black text-emerald-800 uppercase tracking-widest mb-3">Show Barcode at Counter for Collection</p>
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                        <Barcode value={order.tracking_barcode} width={1.5} height={45} fontSize={12} displayValue={true} background="#ffffff" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PAST ORDERS HISTORY */}
        {completedOrders.length > 0 && (
          <div className="bg-white rounded-[2rem] shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 p-8 md:p-10 space-y-6">
            <div className="border-b border-slate-100 pb-6">
              <h2 className="text-2xl font-black text-[#1a1c4b] tracking-tight">Past Orders History</h2>
            </div>
            <div className="space-y-3">
              {completedOrders.map(order => (
                <div key={order.id} className="flex justify-between items-center p-4 rounded-xl bg-slate-50/60 border border-slate-100">
                  <div>
                    <p className="font-black text-sm text-[#1a1c4b]">{order.order_number}</p>
                    <p className="text-xs text-slate-400">{new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-sm text-[#1a1c4b] tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg uppercase tracking-wider mt-1 inline-block">Delivered</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </section>

      {/* =========================================
          3. MODALS & PROFESSIONAL TUTORIAL OVERLAYS
      ========================================= */}
      
      {/* Verification Modal */}
      {showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center">
            <div className="w-14 h-14 bg-amber-50 text-amber-600 border border-amber-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-black">✉️</div>
            <h2 className="text-xl font-black text-[#1a1c4b] mb-2">Verify Your Email Address</h2>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Your account is active, but please verify your email (<strong className="text-slate-800">{customer?.email}</strong>) to start scheduling online pickups.
            </p>
            {resendMsg && (
              <div className="mb-4 bg-indigo-50 text-indigo-700 p-3 rounded-xl text-xs font-bold border border-indigo-100">
                {resendMsg}
              </div>
            )}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg shadow-[#1a1c4b]/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {resending ? 'Generating Link...' : 'Resend Verification Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVerificationModal(false);
                  if (!localStorage.getItem('freshmark_tutorial_seen')) setShowTutorial(true);
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all"
              >
                Explore Dashboard First
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verified Welcome Modal */}
      {showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-black">✓</div>
            <h2 className="text-xl font-black text-[#1a1c4b] mb-2">Account Successfully Verified!</h2>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Welcome aboard, {customer?.name}! Your email address is confirmed. You now have full access to schedule pickups and track laundry.
            </p>
            <button
              onClick={() => setShowWelcomeVerified(false)}
              className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-[#1a1c4b]/20 transition-all"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* First-Time User Interactive Tutorial Modal */}
      {showTutorial && !showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-white rounded-[2.5px] rounded-[2.5rem] max-w-lg w-full p-8 sm:p-10 shadow-2xl border border-slate-100 text-center flex flex-col items-center relative overflow-hidden">
            
            <div className="absolute top-0 left-0 right-0 h-2 bg-slate-100 flex">
              <div className="bg-[#ffd500] h-full transition-all duration-300" style={{ width: `${((tutorialStep + 1) / tutorialSlides.length) * 100}%` }}></div>
            </div>

            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full mb-6">
              {tutorialSlides[tutorialStep].badge}
            </span>

            <h3 className="text-2xl font-black text-[#1a1c4b] mb-3 tracking-tight">{tutorialSlides[tutorialStep].title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-8 max-w-md">
              {tutorialSlides[tutorialStep].desc}
            </p>

            <div className="flex gap-2 mb-8">
              {tutorialSlides.map((_, i) => (
                <div key={i} className={`h-2 rounded-full transition-all ${i === tutorialStep ? 'bg-[#1a1c4b] w-8' : 'bg-slate-200 w-2'}`} />
              ))}
            </div>

            <div className="w-full flex gap-4">
              <button onClick={completeTutorial} className="flex-1 py-4 text-xs font-black uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors">
                Skip Tutorial
              </button>
              <button 
                onClick={() => tutorialStep < tutorialSlides.length - 1 ? setTutorialStep(prev => prev + 1) : completeTutorial()}
                className="flex-[2] bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black py-4 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-yellow-400/20 transition-transform hover:-translate-y-0.5"
              >
                {tutorialStep < tutorialSlides.length - 1 ? 'Next Step →' : 'Get Started Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Slide-over Drawer */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-100 flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-sm font-black text-[#1a1c4b] uppercase tracking-wider">Profile & Security Settings</h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {profileMsg.text && (
                <div className={`p-4 rounded-xl text-xs font-black border text-center ${profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  {profileMsg.text}
                </div>
              )}
              
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Full Name</label>
                  <input type="text" required value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                  <input type="tel" required value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                  <input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]" />
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-black text-[#1a1c4b] uppercase tracking-wider mb-3">Change Password</h3>
                  <div className="space-y-3">
                    <input type="password" placeholder="Current Password" value={profileForm.current_password} onChange={e => setProfileForm({...profileForm, current_password: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]" />
                    <input type="password" placeholder="New Password" value={profileForm.new_password} onChange={e => setProfileForm({...profileForm, new_password: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]" />
                    <input type="password" placeholder="Confirm New Password" value={profileForm.new_password_confirmation} onChange={e => setProfileForm({...profileForm, new_password_confirmation: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#1a1c4b]" />
                  </div>
                </div>

                <button type="submit" disabled={updatingProfile} className="w-full mt-4 bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] font-black py-4 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-yellow-400/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {updatingProfile ? 'Saving Changes...' : 'Save Profile Settings'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}