'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function CustomerAuthPage() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form Fields
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [friendReferralCode, setFriendReferralCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const endpoint = isRegistering ? '/customer/register' : '/customer/login';
      const payload = isRegistering
        ? {
            name,
            phone,
            email: email || null,
            password,
            friend_referral_code: friendReferralCode || null,
          }
        : { phone, password };

      const response = await api.post(endpoint, payload);
      const { access_token, customer } = response.data;

      // Store auth token and user profile
      localStorage.setItem('customer_token', access_token);
      localStorage.setItem('customer_user', JSON.stringify(customer));

      // Set default header for API instance
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;

      // Redirect to the customer dashboard
      router.push('/customer/dashboard');
    } catch (err: any) {
      console.error(err);
      if (err.response?.data?.errors) {
        const firstErrorKey = Object.keys(err.response.data.errors)[0];
        setErrorMsg(err.response.data.errors[firstErrorKey][0]);
      } else {
        setErrorMsg(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col justify-center items-center p-4">
      
      {/* Brand Logo Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 text-white font-black text-2xl shadow-lg shadow-indigo-500/30 mb-3">
          DL
        </div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
          Decale Laundry
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {isRegistering ? 'Create your laundry portal account' : 'Welcome back! Track your laundry in real time'}
        </p>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700 p-6 sm:p-8">
        
        {/* Auth Mode Toggle Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => { setIsRegistering(false); setErrorMsg(''); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              !isRegistering
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsRegistering(true); setErrorMsg(''); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all ${
              isRegistering
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-lg font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Registration Extra Fields */}
          {isRegistering && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="John Doe"
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              placeholder="0712345678"
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-semibold"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {isRegistering && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Email Address <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="email"
                placeholder="john@example.com"
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {isRegistering && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Friend's Referral Code <span className="text-emerald-500 font-normal">(Earn Bonus)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Q66J6G"
                className="w-full border border-dashed border-emerald-400 bg-emerald-50/50 dark:bg-emerald-500/5 text-slate-900 dark:text-white rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all uppercase font-mono font-bold"
                value={friendReferralCode}
                onChange={(e) => setFriendReferralCode(e.target.value.toUpperCase())}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            ) : isRegistering ? (
              'Create Account'
            ) : (
              'Sign In to Portal'
            )}
          </button>
        </form>
      </div>

      {/* Footer info */}
      <p className="text-xs text-slate-400 mt-6 text-center">
        Need assistance with an existing order? Contact staff at the front desk.
      </p>
    </div>
  );
}