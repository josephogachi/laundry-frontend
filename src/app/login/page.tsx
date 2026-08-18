'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import PublicLayoutWrapper from '@/components/PublicLayoutWrapper';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/customer/login', {
        phone,
        password,
      });

      localStorage.setItem('auth_token', response.data.access_token);
      localStorage.setItem('customer_data', JSON.stringify(response.data.customer));

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = 'https://api.freshmarkdrycleaners.co.ke/api/auth/google/redirect';
  };

  return (
    <PublicLayoutWrapper>
      {/* Main Form Container wrapped seamlessly */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden py-16 md:py-24">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#ffd500]/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-[2rem] shadow-[0_10px_40px_rgb(0,0,0,0.06)] border border-slate-100 relative z-10">
          
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-[#1a1c4b] tracking-tight">Welcome Back</h2>
            <p className="text-slate-500 mt-1.5 text-sm font-medium">Sign in to manage your laundry orders and profile</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-xs font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-700 font-bold py-3.5 px-4 rounded-2xl border border-slate-200 transition-all shadow-sm mb-6 text-sm group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.23 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.87 0 12s.43 3.87 1.18 5.39l4.09-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-slate-100"></div>
            <span className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Or with phone</span>
            <div className="flex-1 border-t border-slate-100"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Phone Number</label>
              <input
                type="text"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 placeholder:text-slate-400"
                placeholder="e.g. 0712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Password</label>
                <Link href="/forgot-password" className="text-xs font-bold text-indigo-600 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <input
                type="password"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-[#1a1c4b] focus:bg-white outline-none transition-all font-bold text-slate-700 placeholder:text-slate-400"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black py-4 rounded-2xl transition-all shadow-[0_8px_20px_rgba(26,28,75,0.2)] disabled:bg-slate-300 mt-2 text-sm tracking-wide"
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <p className="text-center mt-8 text-xs font-bold text-slate-500">
            Don't have an account?{' '}
            <Link href="/register" className="text-[#1a1c4b] font-black hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </PublicLayoutWrapper>
  );
}