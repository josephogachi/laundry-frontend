'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/customer/register', {
        name,
        phone,
        email,
        password,
        friend_referral_code: referralCode || undefined,
      });

      localStorage.setItem('auth_token', response.data.access_token);
      localStorage.setItem('customer_data', JSON.stringify(response.data.customer));

      router.push('/dashboard');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 
        Object.values(err.response?.data?.errors || {}).flat().join(' ') || 
        'Registration failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = 'https://api.freshmarkdrycleaners.co.ke/api/auth/google/redirect';
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBFF] dark:bg-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Standard Public Header */}
      <header className="w-full bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 py-4 px-6 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl sm:text-2xl font-black text-[#1a1c4b] dark:text-white tracking-tight flex items-center gap-2">
            <span className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            </span>
            Fresh Mark <span className="text-amber-500">Dry Cleaners</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-slate-400 hidden sm:inline">Have an account?</span>
            <Link href="/login" className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 font-black text-xs px-4 py-2.5 rounded-xl uppercase tracking-wider transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Form Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden my-auto py-12">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#ffd500]/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 sm:p-10 rounded-[2rem] shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 dark:border-slate-700 relative z-10 my-8">
          
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-[#1a1c4b] dark:text-white tracking-tight">Create Account</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm font-medium">Join us to manage your laundry orders effortlessly.</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 p-4 rounded-xl mb-6 text-xs font-bold text-center border border-red-100 dark:border-red-500/20">
              {error}
            </div>
          )}

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900/80 text-slate-700 dark:text-slate-200 font-bold py-3.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 transition-all shadow-sm mb-6 text-sm group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.23 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.87 0 12s.43 3.87 1.18 5.39l4.09-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <span>Sign up with Google</span>
          </button>

          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-slate-100 dark:border-slate-700"></div>
            <span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Or register manually</span>
            <div className="flex-1 border-t border-slate-100 dark:border-slate-700"></div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
              <input
                type="text"
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Phone Number</label>
              <input
                type="text"
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                placeholder="e.g. 0712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
              <input
                type="email"
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Password</label>
              <input
                type="password"
                required
                minLength={8}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Referral Code (Optional)</label>
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400 uppercase"
                placeholder="Got a code from a friend?"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a1c4b] hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-[0_8px_20px_rgba(26,28,75,0.2)] disabled:bg-slate-300 mt-2 text-sm tracking-wide"
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <p className="text-center mt-8 text-xs font-bold text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-[#1a1c4b] dark:text-white font-black hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>

      {/* Standard Public Footer */}
      <footer className="w-full bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 py-6 px-6 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
        <p>© {new Date().getFullYear()} Fresh Mark Dry Cleaners. All rights reserved.</p>
      </footer>
    </div>
  );
}