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
  Download: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Clock: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  FileText: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="10 9 9 9 8 9" strokeLinecap="round" strokeLinejoin="round" />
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
      badge: "Getting Started"
    },
    {
      title: "Schedule Pickups",
      desc: "Request a pickup anytime. We collect your items right from your door and handle the cleaning.",
      badge: "Convenience"
    },
    {
      title: "Live Order Tracking",
      desc: "Follow your clothes transparently through every stage—from Washing to Ready for collection.",
      badge: "Real-Time Updates"
    },
    {
      title: "Earn Loyalty Rewards",
      desc: "Earn loyalty points on every order, and share your referral code to enjoy shared bonuses!",
      badge: "Rewards Program"
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-[#f97316] rounded-full animate-spin"></div>
          <span className="font-semibold text-xs text-slate-500 uppercase tracking-widest">Loading Portal...</span>
        </div>
      </div>
    );
  }

  const inputClass = "w-full border border-slate-200 bg-white rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all text-slate-900";

  return (
    <div className="w-full font-sans text-slate-800 bg-[#F4F5F7] min-h-screen pt-24 sm:pt-28 pb-16">
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-6">
        
        {/* =========================================
            1. INTELLIGENT WELCOME HEADER
        ========================================= */}
        <div className="bg-white border border-slate-200 rounded-md p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#1A1C4B] tracking-tight mb-1">
              {greeting}, {customer?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-500 font-medium mt-1">
              You currently have <span className="text-[#f97316] font-semibold">{activeOrders.length} active orders</span> in progress and <span className="font-semibold text-[#1A1C4B]">{loyaltyPoints.toLocaleString()} loyalty points</span> available.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {isVerified ? (
              <button onClick={() => router.push('/dashboard/new')} className="flex-1 md:flex-none bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold py-2 px-5 rounded-sm text-sm transition-colors shadow-sm flex items-center justify-center gap-2">
                <Icon.Plus className="w-4 h-4" />
                Request Pickup
              </button>
            ) : (
              <button onClick={() => setShowVerificationModal(true)} className="flex-1 md:flex-none bg-amber-50 border border-amber-200 text-amber-700 font-semibold py-2 px-5 rounded-sm text-sm flex items-center justify-center gap-2">
                <Icon.AlertCircle className="w-4 h-4" />
                Verify Email
              </button>
            )}
            
            <div className="flex items-center gap-2">
              <button onClick={() => setShowSettings(true)} className="p-2 rounded-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors" title="Profile Settings">
                <Icon.Settings className="w-4 h-4" />
              </button>
              <button onClick={handleLogout} className="p-2 rounded-sm border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors" title="Sign out">
                <Icon.LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* =========================================
            2. DOWNLOADS SECTION (Company Resources)
        ========================================= */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
              <Icon.FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1A1C4B]">Company Documents</h2>
              <p className="text-xs text-slate-500 font-medium">View or download our latest pricing and company profile.</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {settings.company_profile_url ? (
              <a href={settings.company_profile_url} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none bg-white border border-slate-200 hover:border-[#1A1C4B] hover:bg-slate-50 text-slate-700 font-semibold py-2 px-4 rounded-sm text-xs transition-colors flex items-center justify-center gap-2">
                <Icon.Download className="w-3.5 h-3.5" />
                Profile
              </a>
            ) : (
              <span className="text-[10px] text-slate-400 italic px-2">Profile pending</span>
            )}

            {settings.rates_document_url ? (
              <a href={settings.rates_document_url} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none bg-white border border-slate-200 hover:border-[#1A1C4B] hover:bg-slate-50 text-slate-700 font-semibold py-2 px-4 rounded-sm text-xs transition-colors flex items-center justify-center gap-2">
                <Icon.Download className="w-3.5 h-3.5" />
                Rates
              </a>
            ) : (
              <span className="text-[10px] text-slate-400 italic px-2">Rates pending</span>
            )}
          </div>
        </div>

        {/* =========================================
            3. METRICS, LOYALTY REDEMPTION & REFERRAL
        ========================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Stats Column */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div className="bg-white rounded-md p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-sm bg-slate-50 border border-slate-100 text-[#1A1C4B] flex items-center justify-center">
                  <Icon.ShoppingBag className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Orders</span>
              </div>
              <p className="text-3xl font-semibold text-[#1A1C4B] tabular-nums mt-2">{orders.length}</p>
            </div>

            <div className="bg-white rounded-md p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-sm bg-orange-50 border border-orange-100 text-[#f97316] flex items-center justify-center">
                      <Icon.Award className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Loyalty Balance</span>
                  </div>
                  {canRedeemPoints && (
                    <span className="text-[9px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider">Redeemable</span>
                  )}
                </div>
                <p className="text-3xl font-semibold text-[#1A1C4B] tabular-nums mt-2">
                  {loyaltyPoints.toLocaleString()} <span className="text-xs font-medium text-slate-400">pts</span>
                </p>
                <p className="text-sm font-medium text-emerald-600 mt-1 tabular-nums">
                  = KES {pointsWorthKsh.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                {canRedeemPoints ? (
                  <button 
                    onClick={() => router.push('/dashboard/new?redeem=true')}
                    className="w-full text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 py-2 rounded-sm transition-colors"
                  >
                    Order & Redeem Points
                  </button>
                ) : (
                  <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-sm border border-slate-200 leading-tight">
                    Reach <span className="font-semibold text-slate-700">KES 200</span> ({remainingPointsForReward.toLocaleString()} more pts) to redeem on your next order.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Referral & Review Quick Action Column */}
          <div className="lg:col-span-2 grid grid-cols-1 gap-6">
            <div className="bg-white rounded-md p-6 sm:p-8 shadow-sm border border-slate-200 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-3 text-[#f97316]">
                <Icon.Share2 className="w-4 h-4" />
                <h2 className="text-xs font-semibold uppercase tracking-wider">Referral Program</h2>
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1A1C4B] mb-2">Share the FreshMark Experience</h3>
              <p className="text-slate-500 text-sm mb-6 max-w-md font-medium leading-relaxed">
                Invite friends to use FreshMark. When they sign up and place their first order using your code, you'll instantly earn bonus loyalty points to use on your next wash.
              </p>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-sm px-4 py-2 flex items-center justify-between min-w-[200px]">
                  <span className="text-lg font-semibold tracking-widest font-mono text-[#1A1C4B]">{customer?.referral_code || '------'}</span>
                </div>
                <button 
                  onClick={copyReferral} 
                  className="bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold py-2 px-6 rounded-sm text-sm transition-colors shadow-sm"
                >
                  {copied ? 'Code Copied!' : 'Copy Code'}
                </button>
              </div>
            </div>

            {/* Quick Review Card */}
            <div className="bg-white rounded-md p-6 shadow-sm border border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-sm bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Icon.Star className="w-5 h-5 fill-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1A1C4B]">Rate Your Experience</h3>
                  <p className="text-xs text-slate-500">Share your feedback or rate our services.</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveOrderForReview({ id: null, order_number: 'General Service' })}
                className="bg-[#1A1C4B] hover:bg-[#25286a] text-white font-semibold py-2 px-4 rounded-sm text-xs transition-colors shrink-0"
              >
                Leave Review
              </button>
            </div>
          </div>
        </div>

        {/* =========================================
            4. ACTIVE ORDERS LIST
        ========================================= */}
        <div className="bg-white rounded-md shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1A1C4B] tracking-tight flex items-center gap-2">
              <Icon.Clock className="w-4 h-4 text-slate-400" />
              Active Orders
            </h2>
            <span className="text-[10px] font-semibold bg-slate-100 border border-slate-200 text-slate-600 px-2.5 py-1 rounded-sm uppercase tracking-wider">
              {activeOrders.length} Active
            </span>
          </div>

          {activeOrders.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-12 h-12 bg-slate-50 border border-slate-100 text-slate-400 rounded-sm flex items-center justify-center mx-auto mb-3">
                <Icon.ShoppingBag className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700">No active orders right now.</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">When you schedule or drop off laundry, progress appears here.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeOrders.map(order => (
                <div key={order.id} className="p-6 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-sm uppercase tracking-wider">
                          {order.order_number}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#1A1C4B]">{order.items?.length || 0} Garments / Items</p>
                      <p className="text-xs text-slate-500 mt-0.5">Submitted on {order.created_at ? new Date(order.created_at).toLocaleDateString() : ''}</p>
                    </div>
                    <div className="text-left md:text-right">
                      <span className="text-[10px] font-semibold text-[#f97316] uppercase tracking-widest block mb-0.5">{order.status ? order.status.replace(/_/g, ' ') : ''}</span>
                      <p className="text-base font-semibold text-[#1A1C4B] tabular-nums">KES {Number(order.total_amount || 0).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Minimalist Progress Tracker */}
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-sm">
                    <div className="flex justify-between mb-2 relative z-10 px-1">
                      {['Received', 'Washing', 'Drying', 'Ready'].map((step, idx) => {
                        let stepIndex = idx;
                        if (step === 'Ready') stepIndex = 4;
                        const isActive = getProgressStep(order.status || '') >= stepIndex;
                        return (
                          <div key={step} className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full mb-1.5 border-2 transition-all bg-white ${isActive ? 'border-[#f97316]' : 'border-slate-300'}`}></div>
                            <span className={`text-[9px] font-semibold uppercase tracking-wider ${isActive ? 'text-[#1A1C4B]' : 'text-slate-400'}`}>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="relative h-1 bg-slate-200 rounded-full mx-3 -mt-[22px] z-0">
                      <div 
                        className="absolute top-0 left-0 h-full bg-[#f97316] rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (getProgressStep(order.status || '') / 4) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {order.status && order.status.includes('ready') && order.tracking_barcode && (
                    <div className="mt-4 p-4 border border-emerald-200 bg-emerald-50 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-emerald-800">
                        <Icon.Check className="w-4 h-4" />
                        <p className="text-xs font-semibold uppercase tracking-wider">Show Barcode at Counter to Collect</p>
                      </div>
                      <div className="bg-white p-2 rounded-sm border border-emerald-100 shrink-0">
                        <Barcode value={order.tracking_barcode} width={1.2} height={35} fontSize={10} displayValue={true} background="#ffffff" />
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
            <div className="bg-white rounded-md shadow-sm border border-slate-200 p-6 space-y-4">
              <h2 className="text-sm font-semibold text-[#1A1C4B] tracking-tight border-b border-slate-100 pb-4">Past Orders</h2>
              <div className="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                {completedOrders.map(order => (
                  <div key={order.id} className="flex justify-between items-center p-3 rounded-sm bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
                    <div>
                      <p className="font-semibold text-xs text-[#1A1C4B]">{order.order_number}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{order.created_at ? new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-semibold text-xs text-[#1A1C4B] tabular-nums mb-1">KES {Number(order.total_amount || 0).toLocaleString()}</p>
                        <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-sm uppercase tracking-wider">Delivered</span>
                      </div>
                      <button 
                        onClick={() => setActiveOrderForReview(order)}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-[#1A1C4B] text-xs font-semibold rounded-sm transition-colors"
                      >
                        Rate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submitted Reviews History */}
          <div className="bg-white rounded-md shadow-sm border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#1A1C4B] tracking-tight border-b border-slate-100 pb-4 flex items-center gap-2">
              <Icon.Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              Your Submitted Reviews
            </h2>
            {reviews.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                You haven't submitted any reviews yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                {reviews.map(rev => (
                  <div key={rev.id} className="p-3 bg-slate-50 border border-slate-200 rounded-sm space-y-1">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Icon.Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                        <span className="text-xs font-bold text-slate-700 ml-1">{rev.rating}.0</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{new Date(rev.created_at).toLocaleDateString()}</span>
                    </div>
                    {rev.order && (
                      <p className="text-[10px] font-semibold text-[#f97316]">Order #{rev.order.order_number}</p>
                    )}
                    <p className="text-xs text-slate-600">{rev.comment || 'No comment provided.'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </main>

      {/* =========================================
          6. MODALS & PROFESSIONAL TUTORIAL OVERLAYS
      ========================================= */}
      
      {/* Verification Modal */}
      {showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-md max-w-sm w-full p-6 sm:p-8 shadow-sm border border-slate-200 text-center">
            <div className="w-10 h-10 bg-slate-50 text-slate-600 border border-slate-200 rounded-sm flex items-center justify-center mx-auto mb-4">
              <Icon.Mail className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-[#1A1C4B] mb-2">Verify Your Email</h2>
            <p className="text-xs text-slate-500 mb-6 font-medium leading-relaxed">
              Your account is active, but please verify your email (<strong className="text-slate-800">{customer?.email}</strong>) to schedule pickups online.
            </p>
            {resendMsg && (
              <div className="mb-4 bg-slate-50 text-slate-700 p-3 rounded-sm text-xs font-semibold border border-slate-200">
                {resendMsg}
              </div>
            )}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-[#1A1C4B] hover:bg-[#25286a] text-white font-semibold py-2.5 rounded-sm text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {resending ? 'Generating Link...' : 'Resend Verification Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVerificationModal(false);
                  if (!localStorage.getItem('freshmark_tutorial_seen')) setShowTutorial(true);
                }}
                className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-2.5 rounded-sm text-xs uppercase tracking-wider transition-colors"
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
          <div className="bg-white rounded-md max-w-sm w-full p-6 sm:p-8 shadow-sm border border-slate-200 text-center">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-sm flex items-center justify-center mx-auto mb-4">
              <Icon.Check className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-[#1A1C4B] mb-2">Email Verified</h2>
            <p className="text-xs text-slate-500 mb-6 font-medium leading-relaxed">
              Welcome aboard, {customer?.name}! Your email is confirmed. You now have full access to schedule pickups and track laundry.
            </p>
            <button
              onClick={() => setShowWelcomeVerified(false)}
              className="w-full bg-[#1A1C4B] hover:bg-[#25286a] text-white font-semibold py-2.5 rounded-sm text-xs uppercase tracking-wider shadow-sm transition-colors"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {activeOrderForReview !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-md max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold text-[#1A1C4B]">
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
                  className="flex-1 py-2.5 border border-slate-300 rounded-sm text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingReview} 
                  className="flex-1 py-2.5 bg-[#1A1C4B] text-white rounded-sm text-sm font-semibold hover:bg-[#25286a] flex items-center justify-center gap-2"
                >
                  {submittingReview && <Icon.Spinner className="w-4 h-4" />}
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Professional Minimal Interactive Tutorial Modal */}
      {showTutorial && !showVerificationModal && !showWelcomeVerified && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-md max-w-sm w-full p-8 shadow-lg border border-slate-200 text-center flex flex-col items-center">
            
            <div className="w-10 h-10 bg-slate-50 border border-slate-200 rounded-sm flex items-center justify-center mb-5 text-[#1A1C4B]">
              <Icon.Award className="w-5 h-5" />
            </div>

            <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500 bg-slate-100 px-2 py-0.5 rounded-sm mb-3">
              {tutorialSlides[tutorialStep].badge}
            </span>

            <h3 className="text-base font-semibold text-[#1A1C4B] mb-2 tracking-tight">{tutorialSlides[tutorialStep].title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-8 font-medium">
              {tutorialSlides[tutorialStep].desc}
            </p>

            <div className="flex gap-1.5 mb-8">
              {tutorialSlides.map((_, i) => (
                <div key={i} className={`h-1 rounded-sm transition-all ${i === tutorialStep ? 'bg-[#1A1C4B] w-5' : 'bg-slate-200 w-2'}`} />
              ))}
            </div>

            <div className="w-full flex gap-3">
              <button onClick={completeTutorial} className="flex-1 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors border border-transparent">
                Skip
              </button>
              <button 
                onClick={() => tutorialStep < tutorialSlides.length - 1 ? setTutorialStep(prev => prev + 1) : completeTutorial()}
                className="flex-[2] bg-[#1A1C4B] hover:bg-[#25286a] text-white font-semibold py-2 rounded-sm text-xs transition-colors shadow-sm"
              >
                {tutorialStep < tutorialSlides.length - 1 ? 'Next Step' : 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Slide-over Drawer */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md h-full shadow-lg border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-sm font-semibold text-[#1A1C4B]">Profile Settings</h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-700 p-1 transition-colors">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {profileMsg.text && (
                <div className={`p-3 rounded-sm text-xs font-semibold border text-center ${profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  {profileMsg.text}
                </div>
              )}
              
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input type="text" required value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                  <input type="tel" required value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className={inputClass} />
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <h3 className="text-xs font-semibold text-[#1A1C4B] mb-3">Change Password</h3>
                  <div className="space-y-3">
                    <input type="password" placeholder="Current Password" value={profileForm.current_password} onChange={e => setProfileForm({...profileForm, current_password: e.target.value})} className={inputClass} />
                    <input type="password" placeholder="New Password" value={profileForm.new_password} onChange={e => setProfileForm({...profileForm, new_password: e.target.value})} className={inputClass} />
                    <input type="password" placeholder="Confirm New Password" value={profileForm.new_password_confirmation} onChange={e => setProfileForm({...profileForm, new_password_confirmation: e.target.value})} className={inputClass} />
                  </div>
                </div>

                <button type="submit" disabled={updatingProfile} className="w-full mt-4 bg-[#1A1C4B] hover:bg-[#25286a] text-white font-semibold py-2.5 rounded-sm text-xs uppercase tracking-wider shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                  {updatingProfile ? 'Saving...' : 'Save Settings'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}