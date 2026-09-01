'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import api from '@/lib/api';

const Icon = {
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function StaffLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/staff/login', {
        email: email.trim(),
        password,
      });

      const token = response.data.token || response.data.access_token;
      const user = response.data.user;

      if (token) {
        localStorage.setItem('auth_token', token);
        if (user) {
          localStorage.setItem('admin_user', JSON.stringify(user));
        }
        router.push('/admin/services');
      } else {
        setError('Authentication failed: No token received from server.');
      }
    } catch (err: unknown) {
      console.error('Login error', err);
      
      let errorMessage = 'Invalid credentials. Please try again.';

      if (err instanceof AxiosError && err.response) {
        errorMessage = 
          err.response.data?.errors?.email?.[0] || 
          err.response.data?.message || 
          errorMessage;
      }
        
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all text-slate-900 dark:text-white";

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex items-center justify-center font-sans p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 p-6 sm:p-8 relative z-10">
        
        <div className="text-center mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1A1C4B] dark:text-white tracking-tight mb-1">
            FreshMark<span className="text-[#f97316]">.</span> Staff
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Sign in to manage operations, services, and orders.</p>
        </div>

        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400 p-3 rounded-sm text-xs font-medium flex items-center gap-2">
            <Icon.AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              required
              className={inputClass}
              placeholder="staff@freshmarkdrycleaners.co.ke"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
              <Link href="/staff/forgot-password" className="text-xs font-semibold text-[#f97316] hover:underline">
                Forgot Password?
              </Link>
            </div>
            <input
              type="password"
              required
              className={inputClass}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1A1C4B] hover:bg-[#25286a] dark:bg-[#f97316] dark:hover:bg-[#ea580c] text-white font-medium py-2.5 rounded-sm transition-colors shadow-sm disabled:opacity-50 mt-2 text-xs uppercase tracking-wider flex items-center justify-center gap-2"
          >
            {loading && <Icon.Spinner className="w-4 h-4" />}
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        
      </div>
    </div>
  );
}