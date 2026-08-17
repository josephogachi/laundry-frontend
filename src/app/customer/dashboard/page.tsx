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

    // Check for Post-Verification Redirect (e.g. ?verified=1)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('verified') === '1' || urlParams.get('verified') === 'success') {
      setShowWelcomeVerified(true);
      // Clean up URL silently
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
        
        // Populate profile form
        setProfileForm(prev => ({
          ...prev,
          name: profileData.name || '',
          email: profileData.email || '',
          phone: profileData.phone || ''
        }));

        // Mandatory Verification Check
        if (profileData.email && !profileData.email_verified_at) {
          setShowVerificationModal(true);
        } else {
          // If verified (or no email setup required), check if they need the tutorial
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
      // Assuming you will create this endpoint: Route::put('/customer/profile', [CustomerAuthController::class, 'updateProfile']);
      const response = await api.put('/customer/profile', profileForm);
      setCustomer(response.data.customer);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
      
      // Clear password fields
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

  // Tutorial Content
  const tutorialSlides = [
    {
      title: "Welcome to your Portal",
      desc: "Manage all your laundry needs, track orders in real-time, and earn rewards easily from one place.",
      icon: <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
    },
    {
      title: "Request a Pickup",
      desc: "Tap the main button to schedule a pickup. We'll come to your door, grab your laundry, and handle the rest.",
      icon: <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
    },
    {
      title: "Live Order Tracking",
      desc: "Watch your clothes move from Washing to Ironing to Ready. No more guessing when your laundry is done.",
      icon: <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
    },
    {
      title: "Earn Loyalty Points",
      desc: "You earn points on every order. Share your referral code with friends and you both get rewarded!",
      icon: <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFBFF] dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFF] dark:bg-slate-900 pb-12 relative font-sans">
      
      {/* ============================================================== */}
      {/* 1. UNVERIFIED EMAIL POPUP MODAL (BLOCKS USAGE)                 */}
      {/* ============================================================== */}
      {showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] max-w-md w-full p-8 shadow-2xl text-center border border-slate-100 dark:border-slate-700 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-amber-500"></div>
            <div className="w-20 h-20 bg-amber-50 dark:bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
            </div>
            
            <h2 className="text-2xl font-black text-[#1a1c4b] dark:text-white mb-3">Verify Your Email</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
              Your account is active, but we need to verify your email address (<span className="font-bold text-slate-800 dark:text-slate-200">{customer?.email}</span>) before you can place online orders.
            </p>

            {resendMsg && (
              <div className="mb-6 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 p-4 rounded-xl text-xs font-bold border border-indigo-100 dark:border-indigo-500/20">
                {resendMsg}
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-[#1a1c4b] hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-black py-4 rounded-xl transition-all shadow-[0_8px_20px_rgba(26,28,75,0.2)] text-sm tracking-wide disabled:opacity-50"
              >
                {resending ? 'GENERATING LINK...' : 'RESEND VERIFICATION LINK'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVerificationModal(false);
                  if (!localStorage.getItem('freshmark_tutorial_seen')) setShowTutorial(true);
                }}
                className="w-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold py-4 rounded-xl transition-all text-sm"
              >
                Explore Dashboard First
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. SUCCESSFUL VERIFICATION WELCOME MODAL                       */}
      {/* ============================================================== */}
      {showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] max-w-md w-full p-8 shadow-2xl text-center border border-slate-100 dark:border-slate-700 relative overflow-hidden animate-in zoom-in duration-300">
            <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <h2 className="text-2xl font-black text-[#1a1c4b] dark:text-white mb-3">Account Verified!</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
              Welcome back, {customer?.name}! Your email is now verified. You have full access to schedule pickups and track your laundry online.
            </p>
            <button
              onClick={() => setShowWelcomeVerified(false)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-xl transition-all shadow-[0_8px_20px_rgba(5,150,105,0.2)] text-sm tracking-wide"
            >
              CONTINUE TO DASHBOARD
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. FIRST-TIME DASHBOARD TUTORIAL MODAL                         */}
      {/* ============================================================== */}
      {showTutorial && !showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] max-w-md w-full p-8 shadow-2xl border border-slate-100 dark:border-slate-700 text-center flex flex-col items-center">
            
            {/* Progress Dots */}
            <div className="flex gap-2 mb-8">
              {tutorialSlides.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === tutorialStep ? 'bg-indigo-600 w-6' : 'bg-slate-200 dark:bg-slate-600'}`} />
              ))}
            </div>

            <div className="bg-indigo-50 dark:bg-indigo-500/10 p-5 rounded-3xl mb-6">
              {tutorialSlides[tutorialStep].icon}
            </div>
            
            <h3 className="text-xl font-black text-[#1a1c4b] dark:text-white mb-3">{tutorialSlides[tutorialStep].title}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-10 h-16">
              {tutorialSlides[tutorialStep].desc}
            </p>

            <div className="w-full flex gap-3">
              <button 
                onClick={completeTutorial} 
                className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                Skip
              </button>
              <button 
                onClick={() => tutorialStep < tutorialSlides.length - 1 ? setTutorialStep(prev => prev + 1) : completeTutorial()}
                className="flex-[2] bg-[#1a1c4b] hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-black py-4 rounded-xl shadow-lg transition-all"
              >
                {tutorialStep < tutorialSlides.length - 1 ? 'NEXT STEP' : 'GET STARTED'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. SETTINGS / PROFILE MODAL                                    */}
      {/* ============================================================== */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md h-full shadow-2xl border-l border-slate-100 dark:border-slate-700 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/80">
              <h2 className="text-lg font-black text-[#1a1c4b] dark:text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Profile Settings
              </h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 bg-white dark:bg-slate-700 p-2 rounded-full border border-slate-200 dark:border-slate-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {profileMsg.text && (
                <div className={`p-4 rounded-xl mb-6 text-sm font-bold border ${profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                  {profileMsg.text}
                </div>
              )}
              
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Full Name</label>
                  <input type="text" required value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Phone Number</label>
                  <input type="tel" required value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
                  <input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700">
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 mb-4">Change Password (Optional)</h3>
                  <div className="space-y-4">
                    <input type="password" placeholder="Current Password" value={profileForm.current_password} onChange={e => setProfileForm({...profileForm, current_password: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                    <input type="password" placeholder="New Password" value={profileForm.new_password} onChange={e => setProfileForm({...profileForm, new_password: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                    <input type="password" placeholder="Confirm New Password" value={profileForm.new_password_confirmation} onChange={e => setProfileForm({...profileForm, new_password_confirmation: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>

                <button type="submit" disabled={updatingProfile} className="w-full mt-6 bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 tracking-wide text-sm">
                  {updatingProfile ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. MAIN DASHBOARD CONTENT                                      */}
      {/* ============================================================== */}
      
      <header className="bg-[#1a1c4b] dark:bg-slate-950 pt-10 pb-28 px-4 sm:px-6 text-white rounded-b-[2.5rem] shadow-xl relative overflow-hidden">
        {/* Abstract background shapes */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto flex flex-col gap-8 relative z-10">
          
          <div className="flex justify-between items-center">
            <div>
              <p className="text-indigo-300 font-bold uppercase tracking-widest text-[10px] mb-1.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Client Portal
              </p>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{customer?.name}</h1>
            </div>
            
            {/* Top Right Action Icons */}
            <div className="flex gap-2">
              <button onClick={() => setShowSettings(true)} className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl flex items-center justify-center transition-colors">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              </button>
              <button onClick={handleLogout} className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl flex items-center justify-center transition-colors">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              </button>
            </div>
          </div>
          
          {/* Main Action Button with Verification Protection */}
          {isVerified ? (
            <button onClick={() => router.push('/new-order')} className="w-full sm:w-auto bg-white text-[#1a1c4b] font-black py-4 px-8 rounded-2xl shadow-[0_10px_40px_rgba(255,255,255,0.15)] hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-3">
              <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
              </div>
              REQUEST LAUNDRY PICKUP
            </button>
          ) : (
            <button onClick={() => setShowVerificationModal(true)} className="w-full sm:w-auto bg-slate-800 text-slate-400 font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-3 border border-slate-700 cursor-not-allowed">
              <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              VERIFY EMAIL TO ORDER
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 -mt-16 space-y-6 relative z-20">
        
        {/* 🌟 STATS & LOYALTY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Orders</p>
            </div>
            <p className="text-3xl font-black text-[#1a1c4b] dark:text-white">{orders.length}</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Loyalty Balance</p>
            </div>
            <p className="text-3xl font-black text-[#1a1c4b] dark:text-white tabular-nums">{Number(customer?.loyalty_balance || 0).toLocaleString()} <span className="text-sm text-slate-400">pts</span></p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/10 rounded-bl-[100px] -z-0"></div>
            <div className="flex items-center gap-2 mb-2 relative z-10">
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
              <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Referral Code</p>
            </div>
            <div className="flex items-center justify-between cursor-pointer relative z-10" onClick={copyReferral}>
              <p className="text-2xl font-black text-[#1a1c4b] dark:text-white tracking-widest">{customer?.referral_code || '------'}</p>
              <button className="text-[10px] font-black text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 rounded-lg uppercase tracking-wider transition-colors hover:bg-indigo-100">
                {copied ? 'COPIED!' : 'COPY'}
              </button>
            </div>
          </div>

        </div>

        {/* ACTIVE ORDERS SECTION */}
        <h2 className="text-lg font-black text-[#1a1c4b] dark:text-white pt-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          Active Orders
        </h2>
        
        {activeOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-[1.5rem] p-12 text-center shadow-sm border border-slate-100 dark:border-slate-700 border-dashed">
            <div className="w-16 h-16 mx-auto bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
            </div>
            <p className="font-bold text-slate-900 dark:text-white text-lg">No active orders</p>
            <p className="text-sm font-medium text-slate-500 mt-1">When you drop off or schedule laundry, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {activeOrders.map(order => (
              <div key={order.id} className="bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                
                <div className="p-6 border-b border-slate-50 dark:border-slate-700 flex justify-between items-start">
                  <div>
                    <span className="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 text-[10px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest inline-block mb-2">
                      {order.order_number}
                    </span>
                    <p className="font-black text-slate-900 dark:text-white text-lg">
                      {order.items?.length || 0} Items
                    </p>
                    <p className="text-xs font-bold text-slate-400 mt-1">Dropped off {new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <p className="text-xl font-black text-[#1a1c4b] dark:text-white mt-1 tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                  </div>
                </div>

                {/* Progress Tracker UI */}
                <div className="p-6 bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex justify-between mb-2 relative z-10">
                    {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                      let stepIndex = idx;
                      if (step === 'Ready') stepIndex = 4;
                      const isActive = getProgressStep(order.status) >= stepIndex;
                      return (
                        <div key={step} className="flex flex-col items-center">
                          <div className={`w-5 h-5 rounded-full mb-1.5 border-4 transition-colors ${isActive ? 'bg-indigo-600 border-indigo-200 dark:border-indigo-900/50' : 'bg-slate-200 dark:bg-slate-700 border-transparent'}`}></div>
                          <span className={`text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Progress Line */}
                  <div className="relative h-1 bg-slate-200 dark:bg-slate-700 rounded-full mt-[-34px] mb-8 mx-3 z-0">
                    <div 
                      className="absolute top-0 left-0 h-full bg-indigo-600 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${Math.min(100, (getProgressStep(order.status) / 4) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Barcode if Ready */}
                {order.status.includes('ready') && (
                  <div className="p-6 border-t border-dashed border-slate-200 dark:border-slate-700 bg-emerald-50/50 dark:bg-emerald-900/10 flex flex-col items-center justify-center text-center">
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      <p className="text-[10px] font-black uppercase tracking-widest">Show barcode at desk to collect</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                      <Barcode value={order.tracking_barcode} width={2} height={50} fontSize={14} displayValue={true} background="#ffffff" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* COMPLETED HISTORY SECTION */}
        {completedOrders.length > 0 && (
          <div className="pt-8">
            <h2 className="text-lg font-black text-[#1a1c4b] dark:text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
              Past Orders
            </h2>
            <div className="space-y-3">
              {completedOrders.map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-800 p-5 rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center transition-all hover:border-slate-200">
                  <div>
                    <p className="font-black text-slate-900 dark:text-white text-sm">{order.order_number}</p>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900 dark:text-white text-sm tabular-nums">KES {Number(order.total_amount).toLocaleString()}</p>
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-wider mt-1 inline-block">Delivered</span>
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