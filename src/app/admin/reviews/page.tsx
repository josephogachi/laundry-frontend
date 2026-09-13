'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  customer?: {
    name: string;
    email: string;
    phone: string;
  };
  order?: {
    order_number: string;
  };
}

const Icon = {
  Star: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polyline points="3 6 5 6 21 6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function AdminReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/admin/reviews');
      setReviews(res.data);
    } catch (err) {
      console.error('Failed to fetch reviews', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    fetchReviews();
  }, [router]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      setReviews(reviews.filter(r => r.id !== id));
    } catch (err) {
      alert('Failed to delete review.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-4">
        <Icon.Spinner className="w-6 h-6 text-slate-400" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-semibold text-[#1A1C4B]">Customer Reviews</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage and monitor feedback submitted by customers.</p>
        </div>
        <span className="text-xs font-semibold bg-slate-100 border border-slate-200 px-3 py-1 rounded-sm text-slate-600">
          Total: {reviews.length}
        </span>
      </div>

      <div className="bg-white rounded-md shadow-sm border border-slate-200 overflow-hidden">
        {reviews.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-400">
            No customer reviews found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Rating</th>
                  <th className="p-4 font-semibold">Order</th>
                  <th className="p-4 font-semibold">Comment</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {reviews.map(rev => (
                  <tr key={rev.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-medium text-[#1A1C4B]">
                      {rev.customer?.name || 'Guest User'}
                      <span className="block text-[11px] text-slate-400 font-normal">{rev.customer?.email || rev.customer?.phone}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Icon.Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                        <span className="font-bold text-slate-700 ml-1">{rev.rating}.0</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {rev.order ? (
                        <span className="text-indigo-600 font-semibold bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-sm">
                          #{rev.order.order_number}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">General Service</span>
                      )}
                    </td>
                    <td className="p-4 max-w-xs truncate" title={rev.comment || ''}>
                      {rev.comment || <span className="text-slate-400 italic">No comment provided</span>}
                    </td>
                    <td className="p-4 text-slate-500">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDelete(rev.id)} 
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors"
                        title="Delete Review"
                      >
                        <Icon.Trash className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}