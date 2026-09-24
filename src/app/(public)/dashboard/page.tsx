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

// --- Upgraded Premium Icon Set ---
const Icon = {
  Check: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Settings: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  LogOut: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ShoppingBag: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Award: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Sparkles: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Share2: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Download: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Clock: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  FileText: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="10 9 9 9 8 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Star: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ChevronRight: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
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
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [greeting, setGreeting] = useState('');
  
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
    // Intelligent Greeting Logic
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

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
        const [profileRes, ordersRes, reviewsRes, settingsRes] = await Promise.all([
          api.get('/customer/me'),
          api.get('/customer/orders'),
          api.get('/customer/reviews').catch(() => ({ data: [] })),
          api.get('/settings').catch(() => ({ data: {} }))
        ]);
        
        const profileData = profileRes.data;
        setCustomer(profileData);
        setOrders(ordersRes.data);
        setReviews(reviewsRes.data || []);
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
      title: "Welcome to FreshMark",
      desc: "Manage your laundry needs, track garments in real-time, and unlock rewards effortlessly.",
      badge: "Getting Started",
      icon: <Icon.Award className="w-6 h-6 text-[#1A1C4B]" />
    },
    {
      title: "Schedule Pickups",
      desc: "Request a pickup anytime. We collect your items right from your door and handle the cleaning.",
      badge: "Convenience",
      icon: <Icon.Clock className="w-6 h-6 text-[#1A1C4B]" />
    },
    {
      title: "Live Order Tracking",
      desc: "Follow your clothes transparently through every stage—from Washing to Ready for collection.",
      badge: "Real-Time Updates",
      icon: <Icon.ShoppingBag className="w-6 h-6 text-[#1A1C4B]" />
    },
    {
      title: "Earn Loyalty Rewards",
      desc: "Earn loyalty points on every order, and share your referral code to enjoy shared bonuses!",
      badge: "Rewards Program",
      icon: <Icon.Sparkles className="w-6 h-6 text-[#1A1C4B]" />
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex justify-center items-center w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-[#f97316] border-t-transparent animate-spin"></div>
          </div>
          <span className="font-semibold text-[11px] text-slate-500 uppercase tracking-widest">Loading Workspace</span>
        </div>
      </div>
    );
  }

  const inputClass = "w-full border border-slate-200 bg-white rounded-xl p-3 text-sm font-medium outline-none focus:ring-2 focus:ring-[#f97316]/20 focus:border-[#f97316] transition-all text-slate-900 placeholder:text-slate-400 shadow-sm";

  return (
    <div className="w-full font-sans text-slate-800 bg-[#F4F6F8] min-h-screen pt-24 sm:pt-28 pb-16">
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-6">
        
        {/* =========================================
            1. INTELLIGENT WELCOME HEADER
        ========================================= */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200/60 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-gradient-to-br from-orange-50 to-indigo-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
          
          <div className="relative z-10">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1C4B] tracking-tight mb-1.5">
              {greeting}, {customer?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              You currently have <span className="text-[#f97316] font-semibold">{activeOrders.length} active orders</span> in progress and <span className="font-semibold text-[#1A1C4B]">{loyaltyPoints.toLocaleString()} points</span> available.
            </p>
          </div>
          
          <div className="relative z-10 flex flex-wrap items-center gap-3 w-full md:w-auto">
            {isVerified ? (
              <button onClick={() => router.push('/dashboard/new')} className="flex-1 md:flex-none bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold py-2.5 px-6 rounded-xl text-sm transition-all shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 hover:-translate-y-0.5 flex items-center justify-center gap-2">
                <Icon.Plus className="w-4 h-4" />
                Request Pickup
              </button>
            ) : (
              <button onClick={() => setShowVerificationModal(true)} className="flex-1 md:flex-none bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-semibold py-2.5 px-6 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
                <Icon.AlertCircle className="w-4 h-4" />
                Verify Email
              </button>
            )}
            
            <div className="flex items-center gap-2">
              <button onClick={() => setShowSettings(true)} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 shadow-sm transition-all hover:-translate-y-0.5" title="Profile Settings">
                <Icon.Settings className="w-4 h-4" />
              </button>
              <button onClick={handleLogout} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 shadow-sm transition-all hover:-translate-y-0.5" title="Sign out">
                <Icon.LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* =========================================
         2. DOWNLOADS SECTION (Company Resources)
        ========================================= */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-[#1A1C4B] shrink-0 shadow-sm">
              <Icon.FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1A1C4B]">Company Documents</h2>
              <p className="text-[13px] text-slate-500 font-medium mt-0.5">View or download our company profile and terms & conditions.</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {settings.company_profile_url ? (
              <a href={settings.company_profile_url} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none bg-white border border-slate-200 hover:border-[#1A1C4B] hover:text-[#1A1C4B] text-slate-600 font-semibold py-2.5 px-5 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2">
                <Icon.Download className="w-3.5 h-3.5" />
                Profile
              </a>
            ) : (
              <span className="text-[11px] text-slate-400 italic px-2">Profile pending</span>
            )}

            {settings.terms_document_url ? (
              <a href={settings.terms_document_url} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none bg-white border border-slate-200 hover:border-[#1A1C4B] hover:text-[#1A1C4B] text-slate-600 font-semibold py-2.5 px-5 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2">
                <Icon.Download className="w-3.5 h-3.5" />
                Terms
              </a>
            ) : (
              <span className="text-[11px] text-slate-400 italic px-2">Terms pending</span>
            )}
          </div>
        </div>

        {/* =========================================
            3. METRICS, LOYALTY REDEMPTION & REFERRAL
        ========================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Stats Column */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 flex flex-col justify-between">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 text-[#1A1C4B] flex items-center justify-center shadow-sm">
                  <Icon.ShoppingBag className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Orders</span>
              </div>
              <p className="text-4xl font-bold text-[#1A1C4B] tabular-nums tracking-tight">{orders.length}</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl p-6 shadow-sm border border-orange-100 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-orange-200/30 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-orange-100 shadow-sm text-[#f97316] flex items-center justify-center">
                      <Icon.Award className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Loyalty Points</span>
                  </div>
                  {canRedeemPoints && (
                    <span className="text-[10px] bg-emerald-500 text-white px-2 py-1 rounded-md font-bold uppercase tracking-wider shadow-sm">Redeemable</span>
                  )}
                </div>
                <p className="text-4xl font-bold text-[#1A1C4B] tabular-nums tracking-tight">
                  {loyaltyPoints.toLocaleString()} <span className="text-sm font-semibold text-slate-500">pts</span>
                </p>
                <p className="text-sm font-semibold text-emerald-600 mt-1.5 tabular-nums flex items-center gap-1.5">
                  <Icon.Check className="w-3.5 h-3.5" /> Value: KES {pointsWorthKsh.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              <div className="mt-5 pt-5 border-t border-orange-100/60 relative z-10">
                {canRedeemPoints ? (
                  <button 
                    onClick={() => router.push('/dashboard/new?redeem=true')}
                    className="w-full text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl transition-all shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30 flex items-center justify-center gap-2"
                  >
                    Redeem on Next Order <Icon.ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <p className="text-[11.5px] text-slate-600 bg-white/60 backdrop-blur-sm p-3 rounded-xl border border-orange-100 leading-relaxed font-medium">
                    Reach <span className="font-bold text-[#1A1C4B]">KES 200</span> ({remainingPointsForReward.toLocaleString()} more pts) to unlock redemption.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Referral & Review Quick Action Column */}
          <div className="lg:col-span-2 grid grid-cols-1 gap-6">
            <div className="bg-[#1A1C4B] rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden flex flex-col justify-center border border-[#25286a]">
              <div className="absolute right-0 bottom-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -left-10 -top-10 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3.5 text-[#f97316]">
                  <Icon.Sparkles className="w-5 h-5" />
                  <h2 className="text-[11px] font-bold uppercase tracking-widest text-orange-400">Unlock Rewards</h2>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">Share the FreshMark Experience</h3>
                <p className="text-slate-300 text-[13px] sm:text-sm mb-8 max-w-md font-medium leading-relaxed">
                  Invite friends to use FreshMark. When they sign up and place their first order using your code, you'll instantly earn bonus loyalty points to use on your next wash.
                </p>
                
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-5 py-3 flex items-center justify-center min-w-[200px]">
                    <span className="text-lg font-bold tracking-[0.2em] font-mono text-white">{customer?.referral_code || '------'}</span>
                  </div>
                  <button 
                    onClick={copyReferral} 
                    className="bg-white hover:bg-slate-50 text-[#1A1C4B] font-bold py-3 px-8 rounded-xl text-sm transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  >
                    {copied ? 'Code Copied!' : 'Copy Invite Code'}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Review Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 text-amber-500 flex items-center justify-center shrink-0 shadow-sm">
                  <Icon.Star className="w-6 h-6 fill-amber-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1A1C4B] tracking-tight">Rate Your Experience</h3>
                  <p className="text-[13px] text-slate-500 font-medium mt-0.5">Share your feedback to help us improve.</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveOrderForReview({ id: null, order_number: 'General Service' })}
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 shrink-0"
              >
                Leave a Review <Icon.ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* =========================================
            4. ACTIVE ORDERS LIST & APP-LIKE TRACKER
        ========================================= */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="text-lg font-bold text-[#1A1C4B] tracking-tight flex items-center gap-2.5">
              <Icon.Clock className="w-5 h-5 text-[#f97316]" />
              Active Orders
            </h2>
            <span className="text-[11px] font-bold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-sm">
              {activeOrders.length} In Progress
            </span>
          </div>

          {activeOrders.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-slate-50 border border-slate-100 text-slate-300 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Icon.ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-[#1A1C4B] mb-1.5">No active orders right now</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">When you schedule or drop off laundry, you can track it live here.</p>
              <button onClick={() => router.push('/dashboard/new')} className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-orange-200 hover:text-orange-600 text-slate-700 font-bold py-2.5 px-6 rounded-xl text-sm transition-all shadow-sm hover:shadow-md">
                <Icon.Plus className="w-4 h-4" /> Start a New Order
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeOrders.map(order => (
                <div key={order.id} className="p-6 md:p-8 hover:bg-slate-50/30 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md uppercase tracking-widest">
                          #{order.order_number}
                        </span>
                      </div>
                      <p className="text-base font-bold text-[#1A1C4B]">{order.items?.length || 0} Garments / Items</p>
                      <p className="text-[13px] text-slate-500 font-medium mt-1">Submitted on {order.created_at ? new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</p>
                    </div>
                    <div className="text-left md:text-right">
                      <span className="text-[11px] font-bold text-[#f97316] uppercase tracking-widest block mb-1.5">{order.status ? order.status.replace(/_/g, ' ') : ''}</span>
                      <p className="text-xl font-bold text-[#1A1C4B] tabular-nums tracking-tight">KES {Number(order.total_amount || 0).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Premium App-Like Progress Tracker */}
                  <div className="relative pt-2 pb-6">
                    <div className="absolute top-5 left-[10%] right-[10%] h-1 bg-slate-100 rounded-full z-0"></div>
                    <div 
                      className="absolute top-5 left-[10%] h-1 bg-[#f97316] rounded-full z-0 transition-all duration-700 ease-out"
                      style={{ width: `${Math.min(100, (getProgressStep(order.status || '') / 4) * 80)}%` }}
                    ></div>

                    <div className="flex justify-between relative z-10 px-2 sm:px-8">
                      {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                        let stepIndex = idx;
                        if (step === 'Ready') stepIndex = 4; // Ready spans the end
                        const currentProgress = getProgressStep(order.status || '');
                        const isCompleted = currentProgress > stepIndex;
                        const isCurrent = currentProgress === stepIndex;
                        const isPending = currentProgress < stepIndex;

                        return (
                          <div key={step} className="flex flex-col items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 shadow-sm
                              ${isCompleted ? 'bg-[#1A1C4B] text-white border-none' : 
                                isCurrent ? 'bg-[#f97316] text-white ring-4 ring-orange-100 border-none' : 
                                'bg-white border-2 border-slate-200 text-slate-300'}`}
                            >
                              {isCompleted ? <Icon.Check className="w-4 h-4" /> : 
                               isCurrent ? <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div> : 
                               <div className="w-2 h-2 bg-slate-200 rounded-full"></div>}
                            </div>
                            <span className={`text-[11px] font-bold uppercase tracking-widest transition-colors
                              ${isCurrent ? 'text-[#f97316]' : isCompleted ? 'text-[#1A1C4B]' : 'text-slate-400'}`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {order.status && order.status.includes('ready') && order.tracking_barcode && (
                    <div className="mt-6 p-5 border border-emerald-200 bg-emerald-50/50 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-5 shadow-inner">
                      <div className="flex items-center gap-3 text-emerald-800">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
                          <Icon.Check className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] font-bold uppercase tracking-wider">Ready for Collection</p>
                          <p className="text-[11px] font-medium text-emerald-600/80 mt-0.5">Show barcode at counter</p>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-emerald-100/60 shadow-sm shrink-0">
                        <Barcode value={order.tracking_barcode} width={1.5} height={40} fontSize={11} displayValue={true} background="#ffffff" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* =========================================
            5. PAST ORDERS HISTORY & REVIEWS
        ========================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Past Orders */}
          {completedOrders.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 sm:p-8 space-y-5">
              <h2 className="text-base font-bold text-[#1A1C4B] tracking-tight border-b border-slate-100 pb-5">Order History</h2>
              <div className="space-y-3 max-h-72 overflow-y-auto custom-scrollbar pr-2">
                {completedOrders.map(order => (
                  <div key={order.id} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-300 hover:bg-white hover:shadow-sm transition-all group">
                    <div>
                      <p className="font-bold text-[13px] text-[#1A1C4B]">#{order.order_number}</p>
                      <p className="text-[11px] font-medium text-slate-500 mt-1">{order.created_at ? new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-[13px] text-[#1A1C4B] tabular-nums mb-1.5">KES {Number(order.total_amount || 0).toLocaleString()}</p>
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md uppercase tracking-widest">Delivered</span>
                      </div>
                      <button 
                        onClick={() => setActiveOrderForReview(order)}
                        className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 group-hover:border-[#1A1C4B] group-hover:text-[#1A1C4B] text-slate-400 rounded-lg transition-colors shadow-sm"
                        title="Rate Order"
                      >
                        <Icon.Star className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submitted Reviews History */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 sm:p-8 space-y-5">
            <h2 className="text-base font-bold text-[#1A1C4B] tracking-tight border-b border-slate-100 pb-5 flex items-center gap-2.5">
              <Icon.Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              Your Reviews
            </h2>
            {reviews.length === 0 ? (
              <div className="text-center py-12 px-4 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <Icon.Star className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-700">No reviews yet</p>
                <p className="text-[12px] font-medium text-slate-500 mt-1">Share your thoughts on your next completed order.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-72 overflow-y-auto custom-scrollbar pr-2">
                {reviews.map(rev => (
                  <div key={rev.id} className="p-4 bg-white border border-slate-100 shadow-sm rounded-xl space-y-2.5">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100/50">
                        <Icon.Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="text-[11px] font-bold text-amber-700">{rev.rating}.0</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{new Date(rev.created_at).toLocaleDateString()}</span>
                    </div>
                    {rev.order && (
                      <p className="text-[11px] font-bold text-[#f97316] uppercase tracking-wider">Order #{rev.order.order_number}</p>
                    )}
                    <p className="text-[13px] font-medium text-slate-600 leading-relaxed">{rev.comment || <span className="italic text-slate-400">No comment provided.</span>}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </main>

      {/* =========================================
          6. MODALS & PREMIUM ONBOARDING OVERLAYS
      ========================================= */}
      
      {/* Verification Modal */}
      {showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-200 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-400"></div>
            <div className="w-16 h-16 bg-amber-50 text-amber-500 border-4 border-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-5 -mt-2">
              <Icon.Mail className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1C4B] mb-2 tracking-tight">Verify Your Email</h2>
            <p className="text-[13px] text-slate-500 mb-8 font-medium leading-relaxed">
              Your account is active, but please verify your email (<strong className="text-slate-800">{customer?.email}</strong>) to unlock online scheduling.
            </p>
            {resendMsg && (
              <div className="mb-6 bg-slate-50 text-slate-700 p-3.5 rounded-xl text-xs font-bold border border-slate-200 shadow-inner">
                {resendMsg}
              </div>
            )}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-[#1A1C4B] hover:bg-[#25286a] text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all shadow-md hover:shadow-lg disabled:opacity-70"
              >
                {resending ? 'Generating Link...' : 'Resend Verification Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVerificationModal(false);
                  if (!localStorage.getItem('freshmark_tutorial_seen')) setShowTutorial(true);
                }}
                className="w-full bg-white hover:bg-slate-50 text-slate-600 font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest transition-colors"
              >
                Explore Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verified Welcome Modal */}
      {showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-200 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500"></div>
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 border-4 border-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-5 -mt-2">
              <Icon.Check className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1C4B] mb-2 tracking-tight">Email Verified</h2>
            <p className="text-[13px] text-slate-500 mb-8 font-medium leading-relaxed">
              Welcome aboard, {customer?.name}! Your email is confirmed. You now have full access to schedule pickups and track your laundry.
            </p>
            <button
              onClick={() => setShowWelcomeVerified(false)}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-md hover:shadow-lg transition-all"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {activeOrderForReview !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in zoom-in-95">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#1A1C4B] tracking-tight">
                {activeOrderForReview.id ? `Review Order #${activeOrderForReview.order_number}` : 'Rate Our Service'}
              </h3>
              <button onClick={() => setActiveOrderForReview(null)} className="w-8 h-8 bg-slate-50 hover:bg-slate-100 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 transition-colors">
                <Icon.X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Star Rating (1 - 5)</label>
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
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Comment (Optional)</label>
                <textarea 
                  value={reviewComment} 
                  onChange={e => setReviewComment(e.target.value)} 
                  rows={4} 
                  className={inputClass} 
                  placeholder="How was our service? Let us know what you loved or how we can improve."
                ></textarea>
              </div>

              <div className="flex gap-3 pt-3">
                <button 
                  type="button" 
                  onClick={() => setActiveOrderForReview(null)} 
                  className="flex-1 py-3.5 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingReview} 
                  className="flex-1 py-3.5 bg-slate-900 text-white rounded-xl text-[13px] font-bold hover:bg-slate-800 shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-70"
                >
                  {submittingReview && <Icon.Spinner className="w-4 h-4" />}
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Premium Sleek Interactive Tutorial Modal */}
      {showTutorial && !showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-200 text-center flex flex-col items-center relative overflow-hidden">
            
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-[#f97316]/10 rounded-full blur-3xl"></div>
            
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 shadow-sm rounded-2xl flex items-center justify-center mb-6 relative z-10">
              {tutorialSlides[tutorialStep].icon}
            </div>

            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-md mb-4 relative z-10">
              {tutorialSlides[tutorialStep].badge}
            </span>

            <h3 className="text-xl font-bold text-[#1A1C4B] mb-3 tracking-tight relative z-10">{tutorialSlides[tutorialStep].title}</h3>
            <p className="text-[13px] text-slate-500 leading-relaxed mb-8 font-medium relative z-10">
              {tutorialSlides[tutorialStep].desc}
            </p>

            <div className="flex gap-2 mb-8 relative z-10">
              {tutorialSlides.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === tutorialStep ? 'bg-[#1A1C4B] w-6' : 'bg-slate-200 w-2'}`} />
              ))}
            </div>

            <div className="w-full flex gap-3 relative z-10">
              <button onClick={completeTutorial} className="flex-1 py-3 text-[13px] font-bold text-slate-400 hover:text-slate-700 transition-colors">
                Skip
              </button>
              <button 
                onClick={() => tutorialStep < tutorialSlides.length - 1 ? setTutorialStep(prev => prev + 1) : completeTutorial()}
                className="flex-[2] bg-[#1A1C4B] hover:bg-[#25286a] text-white font-bold py-3 rounded-xl text-[13px] transition-all shadow-md shadow-indigo-900/20 hover:shadow-indigo-900/30 hover:-translate-y-0.5"
              >
                {tutorialStep < tutorialSlides.length - 1 ? 'Next Step' : 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Slide-over Drawer */}
      {showSettings && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-base font-bold text-[#1A1C4B] tracking-tight">Profile Settings</h2>
              <button onClick={() => setShowSettings(false)} className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:border-slate-300 shadow-sm transition-colors">
                <Icon.X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 custom-scrollbar">
              {profileMsg.text && (
                <div className={`p-4 rounded-xl text-[13px] font-bold border shadow-inner ${profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  {profileMsg.text}
                </div>
              )}
              
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Full Name</label>
                  <input type="text" required value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Phone Number</label>
                  <input type="tel" required value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
                  <input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className={inputClass} />
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-[#1A1C4B] mb-4">Change Password</h3>
                  <div className="space-y-4">
                    <input type="password" placeholder="Current Password" value={profileForm.current_password} onChange={e => setProfileForm({...profileForm, current_password: e.target.value})} className={inputClass} />
                    <input type="password" placeholder="New Password" value={profileForm.new_password} onChange={e => setProfileForm({...profileForm, new_password: e.target.value})} className={inputClass} />
                    <input type="password" placeholder="Confirm New Password" value={profileForm.new_password_confirmation} onChange={e => setProfileForm({...profileForm, new_password_confirmation: e.target.value})} className={inputClass} />
                  </div>
                </div>

                <div className="pt-4">
                  <button type="submit" disabled={updatingProfile} className="w-full bg-[#1A1C4B] hover:bg-[#25286a] text-white font-bold py-3.5 rounded-xl text-[13px] uppercase tracking-widest shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70">
                    {updatingProfile ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}