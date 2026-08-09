'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

interface Order {
  id: number;
  order_number: string;
  status: string;
  payment_status: string;
  total_amount: string;
  created_at: string;
  tracking_barcode?: string;
}

interface CustomerUser {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  email_verified_at?: string | null;
  loyalty_balance?: number;
  referral_code?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Verification Modal State
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('customer_data');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    // Fetch fresh customer profile, orders, and settings simultaneously
    const fetchData = async () => {
      try {
        const [profileRes, ordersRes, settingsRes] = await Promise.all([
          api.get('/customer/me'),
          api.get('/customer/orders'),
          api.get('/settings')
        ]);
        
        const freshUser = profileRes.data;
        setUser(freshUser);
        localStorage.setItem('customer_data', JSON.stringify(freshUser));

        setOrders(ordersRes.data);
        setSettings(settingsRes.data || {});

        // Trigger verification popup modal if email exists but is not verified
        if (freshUser.email && !freshUser.email_verified_at) {
          setShowVerificationModal(true);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLogout = async () => {
    try {
      await api.post('/customer/logout');
    } catch (error) {
      console.error('Logout failed on server', error);
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('customer_data');
      router.push('/login');
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    setResendMsg('');
    try {
      await api.post('/customer/email/resend');
      setResendMsg('Verification link generated! Check your email inbox or local log file.');
    } catch (err: any) {
      setResendMsg(err.response?.data?.message || 'Failed to resend link. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const copyReferral = () => {
    if (user?.referral_code) {
      navigator.clipboard.writeText(user.referral_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!user) return null;

  const businessName = settings.business_name || 'Fresh Mark';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-[#ffd500] selection:text-[#1a1c4b] relative">
      
      {/* =========================================
          🚨 UNVERIFIED EMAIL POPUP MODAL
      ========================================= */}
      {showVerificationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
            
            <h2 className="text-2xl font-black text-[#1a1c4b] mb-2">Verify Your Email</h2>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              Your account is active, but you must verify your email address (<span className="font-bold text-slate-800">{user.email}</span>) to unlock full portal features and secure your rewards.
            </p>

            {resendMsg && (
              <div className="mb-6 bg-indigo-50 text-indigo-700 p-3.5 rounded-xl text-xs font-bold border border-indigo-100">
                {resendMsg}
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleResendVerification}
                disabled={resending}
                className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-3.5 rounded-xl transition-all shadow-md text-sm tracking-wide disabled:bg-slate-300"
              >
                {resending ? 'SENDING LINK...' : 'RESEND VERIFICATION LINK'}
              </button>

              <button
                onClick={() => setShowVerificationModal(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-xl transition-all text-sm"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          UNIVERSAL HEADER
      ========================================= */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          
          <Link href="/" className="flex items-center group py-2">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="h-12 sm:h-16 w-auto object-contain group-hover:scale-105 transition-transform" />
            ) : (
              <div className="w-12 h-12 bg-[#1a1c4b] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
                {businessName.substring(0, 2).toUpperCase()}
              </div>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-8 font-bold text-sm text-slate-600">
            <Link href="/" className="hover:text-[#1a1c4b] transition-colors">Home</Link>
            <Link href="/services" className="hover:text-[#1a1c4b] transition-colors">Services</Link>
            <Link href="/pricing" className="hover:text-[#1a1c4b] transition-colors">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1a1c4b] transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Welcome back</span>
              <span className="text-sm font-black text-[#1a1c4b]">{user.name}</span>
            </div>

            <button 
              onClick={handleLogout}
              className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-4 py-2.5 rounded-xl transition-colors border border-red-100"
            >
              Log Out
            </button>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-[#1a1c4b] focus:outline-none"
              aria-label="Toggle Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path>
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl py-6 px-6 space-y-4 animate-in slide-in-from-top duration-200">
            <nav className="flex flex-col space-y-3 font-bold text-slate-700 text-base">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b]">Home</Link>
              <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b]">Services</Link>
              <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b]">Pricing</Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-slate-50 hover:text-[#1a1c4b]">Contact</Link>
            </nav>
          </div>
        )}
      </header>

      {/* =========================================
          DASHBOARD MAIN CONTENT
      ========================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto py-12 px-4 sm:px-6">
        
        {/* Top Greeting & Action Banner */}
        <div className="bg-[#1a1c4b] rounded-3xl p-8 md:p-10 mb-10 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-600/30 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#ffd500]/10 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative z-10">
            <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-[#ffd500] text-xs font-bold uppercase tracking-wider mb-3 border border-white/10">
              Customer Portal
            </span>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">Hello, {user.name} 👋</h1>
            <p className="text-indigo-100/80 text-sm max-w-lg">
              Track your laundry status in real-time, view invoice summaries, or schedule your next pickup with ease.
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <Link 
              href="/dashboard/new" 
              className="bg-[#ffd500] hover:bg-yellow-400 text-[#1a1c4b] px-8 py-4 rounded-2xl font-black text-sm tracking-wide transition-all shadow-lg hover:-translate-y-0.5 inline-flex items-center gap-2"
            >
              <span>+ Schedule New Pickup</span>
            </Link>
          </div>
        </div>

        {/* Quick Analytics & Loyalty Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders</p>
              <p className="text-3xl font-black text-[#1a1c4b] mt-1">{orders.length}</p>
            </div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black">
              📦
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active / Processing</p>
              <p className="text-3xl font-black text-amber-500 mt-1">
                {orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center font-black">
              ⚡
            </div>
          </div>

          {/* Loyalty Points Balance Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Loyalty Balance</p>
              <p className="text-2xl font-black text-[#1a1c4b] mt-1">KES {Number(user.loyalty_balance || 0).toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-black">
              ✨
            </div>
          </div>

          {/* Refer-a-Friend Card with Copy Feature */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden">
            <div>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Referral Code</p>
              <div className="flex items-center justify-between mt-2 cursor-pointer" onClick={copyReferral} title="Click to copy">
                <p className="text-xl font-black text-[#1a1c4b] tracking-widest">{user.referral_code || '------'}</p>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                  {copied ? 'Copied!' : 'Copy'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Orders Section Card */}
        <div className="bg-white rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="text-xl font-black text-[#1a1c4b]">Order History</h2>
              <p className="text-slate-500 text-xs mt-0.5">All your previous and current laundry tickets.</p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <div className="w-10 h-10 border-4 border-indigo-200 border-t-[#1a1c4b] rounded-full animate-spin"></div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Loading Orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="p-16 text-center">
              <div className="text-5xl mb-4">🧺</div>
              <h3 className="text-lg font-black text-[#1a1c4b] mb-1">No orders yet</h3>
              <p className="text-slate-500 text-sm mb-6">You haven't placed any laundry orders with us yet.</p>
              <Link 
                href="/dashboard/new" 
                className="bg-[#1a1c4b] text-white px-6 py-3 rounded-xl text-sm font-black hover:bg-indigo-900 transition-colors inline-block shadow-md"
              >
                Place your first order
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-400 text-xs uppercase tracking-wider font-bold">
                    <th className="py-4 px-6 border-b border-slate-100">Order ID</th>
                    <th className="py-4 px-6 border-b border-slate-100">Date Placed</th>
                    <th className="py-4 px-6 border-b border-slate-100">Status</th>
                    <th className="py-4 px-6 border-b border-slate-100">Payment</th>
                    <th className="py-4 px-6 border-b border-slate-100 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-bold text-[#1a1c4b]">
                        #{order.order_number}
                      </td>
                      <td className="py-4 px-6 text-slate-500 text-sm font-medium">
                        {new Date(order.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider inline-block
                          ${order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 
                            order.status === 'cancelled' ? 'bg-red-50 text-red-700 border border-red-100' : 
                            'bg-indigo-50 text-indigo-700 border border-indigo-100'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-xs font-bold uppercase tracking-wider ${order.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-500'}`}>
                          ● {order.payment_status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right font-black text-[#1a1c4b] text-base tabular-nums">
                        KES {parseFloat(order.total_amount || '0').toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      {/* =========================================
          UNIVERSAL FOOTER
      ========================================= */}
      <footer className="bg-[#1a1c4b] text-slate-300 pt-20 pb-10 border-t border-indigo-950 relative overflow-hidden mt-20">
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 relative z-10">
          
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="h-10 w-auto object-contain brightness-0 invert opacity-95" />
              ) : (
                <div className="w-10 h-10 bg-[#ffd500] text-[#1a1c4b] rounded-xl flex items-center justify-center font-black text-lg">
                  {businessName.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <p className="text-sm text-indigo-100/70 leading-relaxed">
              Premium laundry and dry cleaning services delivered right to your door. Freshness guaranteed.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Services</h4>
            <ul className="space-y-2.5 text-sm text-indigo-100/80">
              <li><Link href="/services" className="hover:text-white transition-colors">Wash & Fold</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Dry Cleaning</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Ironing Only</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Commercial Laundry</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Company</h4>
            <ul className="space-y-2.5 text-sm text-indigo-100/80">
              <li><Link href="/" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing Info</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Customer Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-4 uppercase tracking-wider text-xs text-[#ffd500]">Contact Info</h4>
            <ul className="space-y-3 text-sm text-indigo-100/80">
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#ffd500] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                <span>{settings.contact_phone || '+254 700 000 000'}</span>
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#ffd500] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <span>{settings.contact_email || 'info@freshmark.co.ke'}</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 border-t border-indigo-950 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-indigo-100/60 relative z-10">
          <p>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}