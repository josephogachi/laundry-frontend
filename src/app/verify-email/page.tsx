'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');

  const [customer, setCustomer] = useState<any>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    // 1. Get customer data
    const data = localStorage.getItem('customer_data');
    if (!data) {
      router.push('/login');
      return;
    }
    
    const parsed = JSON.parse(data);
    setCustomer(parsed);

    // 2. If already verified, or if they didn't provide an email, let them into the dashboard
    if (parsed.email_verified_at || !parsed.email) {
      router.push('/dashboard');
    }

    // 3. Handle invalid link clicks
    if (errorParam === 'invalid') {
      setStatus('error');
      setMessage('The verification link was invalid or has expired. Please request a new one.');
    }
  }, [router, errorParam]);

  const handleResend = async () => {
    setStatus('loading');
    setMessage('');

    try {
      await api.post('/customer/email/resend');
      setStatus('success');
      setMessage('Verification link sent! Please check your inbox and spam folder.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Failed to send link. Please try again in a minute.');
    }
  };

  if (!customer) return null;

  return (
    <>
      <div className="text-center mb-8">
        <Link href="/" className="inline-block text-2xl font-black text-[#1a1c4b] tracking-tight mb-2">
          Fresh Mark <span className="text-amber-500">Dry Cleaners</span>
        </Link>
        <h2 className="text-2xl font-black text-[#1a1c4b]">Verify Your Email</h2>
        <p className="text-slate-500 mt-1.5 text-sm">
          We sent a secure verification link to <br/>
          <span className="font-bold text-slate-800">{customer.email}</span>
        </p>
      </div>

      {status === 'success' && (
        <div className="mb-6 bg-emerald-50 text-emerald-700 p-4 rounded-xl text-sm font-bold border border-emerald-100 text-center">
          {message}
        </div>
      )}
      
      {status === 'error' && (
        <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-100 text-center">
          {message}
        </div>
      )}

      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-6 text-center">
        <div className="w-16 h-16 bg-indigo-100 text-[#1a1c4b] rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg>
        </div>
        <p className="text-sm text-slate-600 font-medium">
          Click the link in the email to activate your account and access your dashboard.
        </p>
      </div>

      <button
        onClick={handleResend}
        disabled={status === 'loading' || status === 'success'}
        className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-indigo-900/20 disabled:bg-slate-300 disabled:shadow-none text-sm tracking-wide"
      >
        {status === 'loading' ? 'SENDING...' : 'RESEND VERIFICATION LINK'}
      </button>

      <div className="mt-6 text-center">
        <button 
          onClick={() => {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('customer_data');
            router.push('/login');
          }} 
          className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
        >
          Sign out and use a different account
        </button>
      </div>
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-6 relative overflow-hidden">
      {/* Abstract Background Blobs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#ffd500]/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.08)] border border-slate-100 relative z-10">
        <Suspense fallback={<div className="text-center text-sm font-bold text-slate-500">Checking status...</div>}>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  );
}