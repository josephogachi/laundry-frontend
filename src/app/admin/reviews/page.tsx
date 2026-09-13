'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface Customer {
  name: string;
  phone: string;
}

interface Order {
  order_number: string;
}

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  customer?: Customer;
  order?: Order;
}

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Printer: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="14" width="12" height="8" rx="1" />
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
  ),
  Activity: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
};

export default function AdminReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    fetchReviews();
  }, [router]);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/admin/reviews');
      setReviews(res.data);
    } catch (err) {
      console.error('Failed to load reviews', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 relative bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-12 font-sans">
      
      {/* Print Header */}
      <div className="hidden print:block mb-6 border-b border-black pb-4">
        <h1 className="text-xl font-bold uppercase tracking-wider">FRESHMARK DRY CLEANERS</h1>
        <h2 className="text-sm font-medium mt-1">Customer Reviews & Ratings Report</h2>
        <p className="text-xs text-slate-500 mt-1">Generated on: {new Date().toLocaleString()}</p>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700 print:hidden">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.Activity className="w-5 h-5 text-slate-500" />
            Customer Reviews & Ratings
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Monitor feedback submitted by clients across services and orders.</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium text-sm py-2 px-4 rounded-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 shadow-sm whitespace-nowrap"
        >
          <Icon.Printer className="w-4 h-4" />
          Generate Report
        </button>
      </div>

      {/* Reviews Table Container */}
      <div className="bg-white dark:bg-slate-800 rounded-md print:rounded-none border border-slate-200 dark:border-slate-700 print:border-none overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3">
            <Icon.Spinner className="w-5 h-5" />
            <span className="text-sm font-medium">Loading reviews...</span>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar flex-1">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:text-black">
              <thead className="bg-slate-50 dark:bg-slate-900/40 print:bg-white text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider print:text-black print:border-b border-b border-slate-200 dark:border-slate-700 print:border-black">
                <tr>
                  <th className="p-4 print:py-2">Customer</th>
                  <th className="p-4 print:py-2">Order #</th>
                  <th className="p-4 print:py-2">Rating</th>
                  <th className="p-4 print:py-2">Comment</th>
                  <th className="p-4 print:py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 print:divide-slate-300">
                {reviews.map(rev => (
                  <tr key={rev.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 print:hover:bg-transparent transition-colors">
                    <td className="p-4 print:py-2 font-medium text-slate-900 dark:text-white print:text-black">
                      {rev.customer?.name || 'Unknown Client'}
                      <div className="text-xs text-slate-400 dark:text-slate-500 font-normal mt-0.5">{rev.customer?.phone}</div>
                    </td>
                    <td className="p-4 print:py-2 font-mono text-xs">{rev.order?.order_number ? `#${rev.order.order_number}` : 'General'}</td>
                    <td className="p-4 print:py-2 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Icon.Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1.5 tabular-nums">{rev.rating}.0</span>
                      </div>
                    </td>
                    <td className="p-4 print:py-2 text-slate-600 dark:text-slate-300 max-w-xs text-sm">{rev.comment || '-'}</td>
                    <td className="p-4 print:py-2 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">{new Date(rev.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}

                {reviews.length === 0 && !loading && (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-500 text-sm font-medium">
                      No reviews found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}