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
  id: number | null;
  order_number: string;
  tracking_barcode?: string;
  status?: string;
  payment_status?: string;
  total_amount?: string;
  created_at?: string;
  items?: OrderItem[];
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

interface Review {
  id: number;
  order_id: number | null;
  rating: number;
  comment: string | null;
  created_at: string;
  order?: {
    order_number: string;
  };
}

// --- Uniform Line-Icon Set ---
const Icon = {
  Check: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Settings: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  LogOut: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ShoppingBag: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Award: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Share2: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Clock: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Star: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function CustomerDashboardPage() {
  const router = useRouter();
  
  // Data States
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Modals & Overlays
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showWelcomeVerified, setShowWelcomeVerified] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  // Review Modal State
  const [activeOrderForReview, setActiveOrderForReview] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  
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

    const fetchDashboardData = async () => {
      try {
        const [profileRes, ordersRes, reviewsRes] = await Promise.all([
          api.get('/customer/me'),
          api.get('/customer/orders'),
          api.get('/customer/reviews')
        ]);
        
        const profileData = profileRes.data;
        setCustomer(profileData);
        setOrders(ordersRes.data);
        setReviews(reviewsRes.data);
        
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

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/customer/reviews', {
        order_id: activeOrderForReview?.id || null,
        rating: reviewRating,
        comment: reviewComment,
      });
      
      // Refresh reviews list
      const revRes = await api.get('/customer/reviews');
      setReviews(revRes.data);

      setActiveOrderForReview(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      alert('Failed to submit review.');
    } finally {
      setSubmittingReview(false);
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

  // Loyalty calculations (25 pts = 10 KES => 1 pt = 0.40 KES)
  const loyaltyPoints = Number(customer?.loyalty_balance || 0);
  const pointsWorthKsh = loyaltyPoints * 0.40;
  const canRedeemPoints = pointsWorthKsh >= 200;
  const remainingPointsForReward = Math.ceil((200 - pointsWorthKsh) / 0.40);

  const tutorialSlides = [
    {
      title: "Welcome to your Portal",
      desc: "Manage all your laundry needs, track orders in real-time, and earn rewards easily from one place.",
      icon: <Icon.ShoppingBag className="w-10 h-10 text-slate-700 dark:text-slate-200" />
    },
    {
      title: "Request a Pickup",
      desc: "Tap the main button to schedule a pickup. We'll come to your door, grab your laundry, and handle the rest.",
      icon: <Icon.Plus className="w-10 h-10 text-slate-700 dark:text-slate-200" />
    },
    {
      title: "Live Order Tracking",
      desc: "Watch your clothes move from Washing to Ironing to Ready. No more guessing when your laundry is done.",
      icon: <Icon.Clock className="w-10 h-10 text-slate-700 dark:text-slate-200" />
    },
    {
      title: "Earn Loyalty Points",
      desc: "You earn points on every order. Share your referral code with friends and you both get rewarded!",
      icon: <Icon.Award className="w-10 h-10 text-slate-700 dark:text-slate-200" />
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm text-slate-500">Loading Portal...</span>
        </div>
      </div>
    );
  }

  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 pb-12 relative font-sans text-slate-900 dark:text-slate-100">
      
      {/* 1. UNVERIFIED EMAIL POPUP MODAL */}
      {showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400 rounded-sm flex items-center justify-center mx-auto mb-4">
              <Icon.Mail className="w-6 h-6" />
            </div>
            
            <h2 className="text-base font-semibold mb-2">Verify Your Email</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
              Your account is active, but we need to verify your email address (<strong className="text-slate-800 dark:text-slate-200">{customer?.email}</strong>) before you can place online orders.
            </p>

            {resendMsg && (
              <div className="mb-4 bg-indigo-50 border border-indigo-200 text-indigo-800 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-300 p-3 rounded-sm text-xs font-medium">
                {resendMsg}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm transition-colors text-sm shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {resending && <Icon.Spinner className="w-4 h-4" />}
                {resending ? 'Generating Link...' : 'Resend Verification Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVerificationModal(false);
                  if (!localStorage.getItem('freshmark_tutorial_seen')) setShowTutorial(true);
                }}
                className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-sm transition-colors text-sm hover:bg-slate-50"
              >
                Explore Dashboard First
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. SUCCESSFUL VERIFICATION WELCOME MODAL */}
      {showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 rounded-sm flex items-center justify-center mx-auto mb-4">
              <Icon.Check className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold mb-2">Account Verified</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              Welcome back, {customer?.name}! Your email is now verified. You have full access to schedule pickups and track your laundry online.
            </p>
            <button
              onClick={() => setShowWelcomeVerified(false)}
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm transition-colors text-sm shadow-sm"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* 3. FIRST-TIME DASHBOARD TUTORIAL MODAL */}
      {showTutorial && !showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-700 text-center flex flex-col items-center">
            
            <div className="flex gap-1.5 mb-6">
              {tutorialSlides.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-sm transition-all ${i === tutorialStep ? 'bg-slate-900 dark:bg-white w-6' : 'bg-slate-200 dark:bg-slate-700 w-3'}`} />
              ))}
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-sm border border-slate-200 dark:border-slate-700 mb-4">
              {tutorialSlides[tutorialStep].icon}
            </div>
            
            <h3 className="text-base font-semibold mb-2">{tutorialSlides[tutorialStep].title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6 h-12">
              {tutorialSlides[tutorialStep].desc}
            </p>

            <div className="w-full flex gap-3">
              <button 
                onClick={completeTutorial} 
                className="flex-1 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                Skip
              </button>
              <button 
                onClick={() => tutorialStep < tutorialSlides.length - 1 ? setTutorialStep(prev => prev + 1) : completeTutorial()}
                className="flex-[2] bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-xs transition-colors shadow-sm"
              >
                {tutorialStep < tutorialSlides.length - 1 ? 'Next Step' : 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SETTINGS / PROFILE MODAL */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md h-full shadow-xl border-l border-slate-200 dark:border-slate-700 flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Icon.Settings className="w-4 h-4 text-slate-500" />
                Profile Settings
              </h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
              {profileMsg.text && (
                <div className={`p-3 rounded-sm mb-4 text-xs font-medium border ${profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400' : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400'}`}>
                  {profileMsg.text}
                </div>
              )}
              
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input type="text" required value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
                  <input type="tel" required value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className={inputClass} />
                </div>
                
                <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-700">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">Change Password (Optional)</h3>
                  <div className="space-y-3">
                    <input type="password" placeholder="Current Password" value={profileForm.current_password} onChange={e => setProfileForm({...profileForm, current_password: e.target.value})} className={inputClass} />
                    <input type="password" placeholder="New Password" value={profileForm.new_password} onChange={e => setProfileForm({...profileForm, new_password: e.target.value})} className={inputClass} />
                    <input type="password" placeholder="Confirm New Password" value={profileForm.new_password_confirmation} onChange={e => setProfileForm({...profileForm, new_password_confirmation: e.target.value})} className={inputClass} />
                  </div>
                </div>

                <button type="submit" disabled={updatingProfile} className="w-full mt-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm transition-colors text-sm shadow-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  {updatingProfile && <Icon.Spinner className="w-4 h-4" />}
                  {updatingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. LEAVE REVIEW MODAL */}
      {activeOrderForReview !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {activeOrderForReview.id ? `Review Order #${activeOrderForReview.order_number}` : 'Rate Our Service'}
              </h3>
              <button onClick={() => setActiveOrderForReview(null)} className="text-slate-400 hover:text-slate-600">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Star Rating (1 - 5)</label>
                <select 
                  value={reviewRating} 
                  onChange={e => setReviewRating(Number(e.target.value))} 
                  className={inputClass}
                >
                  <option value={5}>★★★★★ (5 Stars - Excellent)</option>
                  <option value={4}>★★★★☆ (4 Stars - Good)</option>
                  <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                  <option value={2}>★★☆☆☆ (2 Stars - Poor)</option>
                  <option value={1}>★☆☆☆☆ (1 Star - Terrible)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Comment (Optional)</label>
                <textarea 
                  value={reviewComment} 
                  onChange={e => setReviewComment(e.target.value)} 
                  rows={3} 
                  className={inputClass} 
                  placeholder="How was our service?"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setActiveOrderForReview(null)} 
                  className="flex-1 py-2.5 border border-slate-300 dark:border-slate-600 rounded-sm text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingReview} 
                  className="flex-1 py-2.5 bg-slate-900 dark:bg-indigo-600 text-white rounded-sm text-sm font-semibold hover:bg-slate-800 dark:hover:bg-indigo-500 flex items-center justify-center gap-2"
                >
                  {submittingReview && <Icon.Spinner className="w-4 h-4" />}
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MAIN DASHBOARD HEADER */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 py-6 px-4 sm:px-6 shadow-sm">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Client Portal</span>
            <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">{customer?.name}</h1>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            {isVerified ? (
              <button onClick={() => router.push('/new-order')} className="bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-sm text-sm transition-colors shadow-sm flex items-center gap-2">
                <Icon.Plus className="w-4 h-4" />
                Request Pickup
              </button>
            ) : (
              <button onClick={() => setShowVerificationModal(true)} className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium py-2 px-4 rounded-sm text-sm flex items-center gap-2 border border-slate-200 dark:border-slate-600 cursor-pointer">
                <Icon.AlertCircle className="w-4 h-4 text-amber-500" />
                Verify Email to Order
              </button>
            )}

            <div className="flex gap-1.5 border-l border-slate-200 dark:border-slate-700 pl-2">
              <button onClick={() => setShowSettings(true)} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-sm transition-colors" title="Settings">
                <Icon.Settings className="w-4 h-4" />
              </button>
              <button onClick={handleLogout} className="p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-700 dark:hover:text-red-400 rounded-sm transition-colors" title="Sign out">
                <Icon.LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        
        {/* STATS & REVIEW CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white dark:bg-slate-800 p-5 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Icon.ShoppingBag className="w-4 h-4 text-slate-400" />
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Orders</p>
              </div>
              <p className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{orders.length}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon.Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Loyalty Balance</p>
                </div>
                {canRedeemPoints && <span className="text-[9px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider">Redeemable</span>}
              </div>
              <p className="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {loyaltyPoints.toLocaleString()} <span className="text-xs font-medium text-slate-400">pts</span>
              </p>
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                = KES {pointsWorthKsh.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>

            <div className="mt-4">
              {canRedeemPoints ? (
                <button 
                  onClick={() => router.push('/new-order?redeem=true')}
                  className="w-full text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:border-emerald-500/20 dark:text-emerald-400 py-1.5 rounded-sm transition-colors"
                >
                  Order & Redeem Points
                </button>
              ) : (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/40 p-1.5 rounded-sm border border-slate-100 dark:border-slate-700 leading-tight">
                  Reach <span className="font-semibold text-slate-700 dark:text-slate-300">KES 200</span> ({remainingPointsForReward.toLocaleString()} more pts) to redeem on your next order.
                </p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Icon.Share2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">Referral Code</p>
              </div>
              <div className="flex items-center justify-between cursor-pointer" onClick={copyReferral}>
                <p className="text-lg font-semibold text-slate-900 dark:text-white tracking-wider font-mono">{customer?.referral_code || '------'}</p>
                <button className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-300 px-2.5 py-1 rounded-sm uppercase tracking-wider">
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Icon.Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Leave a Review</p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                Rate your experience and share feedback with our team.
              </p>
            </div>
            <button 
              onClick={() => setActiveOrderForReview({ id: null, order_number: 'General Service' })}
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2 rounded-sm text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5"
            >
              <Icon.Star className="w-3.5 h-3.5 fill-white" />
              Rate Our Service
            </button>
          </div>

        </div>

        {/* ACTIVE ORDERS SECTION */}
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white pt-2 flex items-center gap-2">
          <Icon.Clock className="w-4 h-4 text-slate-500" />
          Active Orders
        </h2>
        
        {activeOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-md p-10 text-center shadow-sm border border-slate-200 dark:border-slate-700">
            <Icon.ShoppingBag className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2 opacity-50" />
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">No active orders</p>
            <p className="text-xs text-slate-400 mt-0.5">When you drop off or schedule laundry, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map(order => (
              <div key={order.id} className="bg-white dark:bg-slate-800 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                
                <div className="p-5 border-b border-slate-100 dark:border-slate-700/60 flex justify-between items-start">
                  <div>
                    <span className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider inline-block mb-1.5">
                      {order.order_number}
                    </span>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">
                      {order.items?.length || 0} Items
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Dropped off {order.created_at ? new Date(order.created_at).toLocaleDateString() : ''}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                      {order.status ? order.status.replace(/_/g, ' ') : ''}
                    </span>
                    <p className="text-base font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">KES {Number(order.total_amount || 0).toLocaleString()}</p>
                  </div>
                </div>

                {/* Progress Tracker UI */}
                <div className="p-5 bg-slate-50 dark:bg-slate-900/40">
                  <div className="flex justify-between mb-2 relative z-10">
                    {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                      let stepIndex = idx;
                      if (step === 'Ready') stepIndex = 4;
                      const isActive = getProgressStep(order.status || '') >= stepIndex;
                      return (
                        <div key={step} className="flex flex-col items-center">
                          <div className={`w-3.5 h-3.5 rounded-full mb-1 border-2 transition-colors ${isActive ? 'bg-indigo-600 border-indigo-200 dark:border-indigo-900/50' : 'bg-slate-200 dark:bg-slate-700 border-transparent'}`}></div>
                          <span className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Progress Line */}
                  <div className="relative h-1 bg-slate-200 dark:bg-slate-700 rounded-full mt-[-28px] mb-6 mx-4 z-0">
                    <div 
                      className="absolute top-0 left-0 h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${Math.min(100, (getProgressStep(order.status || '') / 4) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Barcode if Ready */}
                {order.status && order.status.includes('ready') && order.tracking_barcode && (
                  <div className="p-5 border-t border-dashed border-slate-200 dark:border-slate-700 bg-emerald-50/50 dark:bg-emerald-900/10 flex flex-col items-center justify-center text-center">
                    <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 mb-2.5">
                      <Icon.Check className="w-4 h-4" />
                      <p className="text-[10px] font-semibold uppercase tracking-wider">Show barcode at desk to collect</p>
                    </div>
                    <div className="bg-white p-3 rounded-sm shadow-sm border border-slate-200">
                      <Barcode value={order.tracking_barcode} width={1.5} height={45} fontSize={12} displayValue={true} background="#ffffff" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* COMPLETED HISTORY SECTION */}
        {completedOrders.length > 0 && (
          <div className="pt-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Icon.Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Past Orders
            </h2>
            <div className="space-y-2.5">
              {completedOrders.map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-800 p-4 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-xs text-slate-900 dark:text-white">{order.order_number}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{order.created_at ? new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-semibold text-xs text-slate-900 dark:text-white tabular-nums">KES {Number(order.total_amount || 0).toLocaleString()}</p>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 px-2 py-0.5 rounded-sm uppercase tracking-wider mt-1 inline-block">Delivered</span>
                    </div>
                    <button 
                      onClick={() => setActiveOrderForReview(order)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-sm transition-colors"
                    >
                      Rate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMER REVIEWS SUBMITTED HISTORY SECTION */}
        <div className="pt-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Icon.Star className="w-4 h-4 text-amber-500" />
            Your Submitted Reviews
          </h2>
          {reviews.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-md p-6 text-center shadow-sm border border-slate-200 dark:border-slate-700 text-xs text-slate-400">
              You haven't submitted any reviews yet.
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map(rev => (
                <div key={rev.id} className="bg-white dark:bg-slate-800 p-4 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Icon.Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                      ))}
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1.5">{rev.rating}.0</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{new Date(rev.created_at).toLocaleDateString()}</span>
                  </div>
                  {rev.order && (
                    <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">Order #{rev.order.order_number}</p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300">{rev.comment || 'No comment provided.'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}