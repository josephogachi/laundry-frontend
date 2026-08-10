'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Extract the token and email provided by Laravel's email link
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== passwordConfirmation) {
      setStatus('error');
      setMessage("Passwords don't match.");
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const res = await api.post('/customer/reset-password', {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      
      setStatus('success');
      setMessage(res.data.message || 'Password has been reset successfully!');
      
      // Send them to login after a brief delay
      setTimeout(() => {
        router.push('/login');
      }, 3000);

    } catch (err: any) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Invalid or expired token. Please request a new link.');
    }
  };

  if (!token || !email) {
    return (
      <div className="text-center">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-100 mb-6">
          Missing reset token or email. Please use the exact link sent to your email.
        </div>
        <Link href="/forgot-password" className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <>
      {status === 'success' && (
        <div className="mb-6 bg-emerald-50 text-emerald-700 p-4 rounded-xl text-sm font-bold border border-emerald-100 text-center">
          {message}
          <p className="mt-2 text-xs font-medium">Redirecting to login...</p>
        </div>
      )}
      
      {status === 'error' && (
        <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-100 text-center">
          {message}
        </div>
      )}

      {status !== 'success' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm text-slate-500 font-medium cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">New Password</label>
            <input
              type="password"
              required
              minLength={8} // Upgraded to 8 to match the Laravel backend
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-medium text-slate-700 placeholder:text-slate-400"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8} // Upgraded to 8 to match the Laravel backend
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-medium text-slate-700 placeholder:text-slate-400"
              placeholder="••••••••"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-indigo-900/20 disabled:bg-slate-300 disabled:shadow-none mt-4 text-sm tracking-wide"
          >
            {status === 'loading' ? 'RESETTING...' : 'RESET PASSWORD'}
          </button>
        </form>
      )}
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-6 relative overflow-hidden">
      
      {/* Abstract Background Blobs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#ffd500]/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.08)] border border-slate-100 relative z-10">
        
        <div className="text-center mb-8">
          <Link href="/" className="inline-block text-2xl font-black text-[#1a1c4b] tracking-tight mb-2">
            Fresh Mark <span className="text-amber-500">Dry Cleaners</span>
          </Link>
          <h2 className="text-2xl font-black text-[#1a1c4b]">Create New Password</h2>
          <p className="text-slate-500 mt-1.5 text-sm">Please secure your account with a strong password.</p>
        </div>

        {/* Suspense boundary is required by Next.js when using useSearchParams() */}
        <Suspense fallback={<div className="text-center text-sm font-bold text-slate-500">Loading form...</div>}>
          <ResetPasswordForm />
        </Suspense>

      </div>
    </div>
  );
}