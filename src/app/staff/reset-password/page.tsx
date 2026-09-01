'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

const Icon = {
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  CheckCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 4L12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

function StaffResetContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(searchParams.get('token') || '');
    setEmail(searchParams.get('email') || '');
  }, [searchParams]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/staff/reset-password', {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      setSuccess(response.data.message || 'Password reset successful! Redirecting to login...');
      setTimeout(() => {
        router.push('/staff/login');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all text-slate-900 dark:text-white";

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 relative z-10">
        
        <div className="text-center mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">Set New Staff Password</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs font-medium">Please enter your new secure password below.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400 p-3 rounded-sm mb-5 text-xs font-medium flex items-center gap-2">
            <Icon.AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-300 p-3 rounded-sm mb-5 text-xs font-medium flex items-center gap-2">
            <Icon.CheckCircle className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Work Email Address</label>
            <input
              type="email"
              disabled
              className={`${inputClass} opacity-60 cursor-not-allowed`}
              value={email}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              className={inputClass}
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              className={inputClass}
              placeholder="Re-enter new password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1A1C4B] hover:bg-[#25286a] dark:bg-[#f97316] dark:hover:bg-[#ea580c] text-white font-medium py-2.5 rounded-sm transition-colors shadow-sm disabled:opacity-50 text-xs uppercase tracking-wider flex items-center justify-center gap-2"
          >
            {loading && <Icon.Spinner className="w-4 h-4" />}
            {loading ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700 text-center">
          <Link href="/staff/login" className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#1A1C4B] dark:hover:text-white transition-colors">
            Return to Staff Login
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function StaffResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#F4F5F7] dark:bg-slate-900 text-xs font-semibold">Loading...</div>}>
      <StaffResetContent />
    </Suspense>
  );
}