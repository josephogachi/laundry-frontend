'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface Subscriber {
  id: number;
  email: string;
  created_at: string;
}

const Icon = {
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Download: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </svg>
  ),
  Send: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="22" y1="2" x2="11" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Search: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function NewsletterAdminPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Bulk Email States
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const fetchSubscribers = async () => {
    try {
      const res = await api.get('/admin/newsletter');
      setSubscribers(res.data);
    } catch (err) {
      console.error('Failed to load subscribers', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, email: string) => {
    if (!window.confirm(`Are you sure you want to remove ${email} from the list?`)) return;
    try {
      await api.delete(`/admin/newsletter/${id}`);
      setSubscribers(subscribers.filter(s => s.id !== id));
    } catch (err) {
      alert('Failed to delete subscriber.');
    }
  };

  const handleExportCSV = () => {
    if (subscribers.length === 0) return alert('No subscribers to export.');
    
    // Create CSV content
    const headers = ['ID', 'Email Address', 'Date Subscribed'];
    const rows = subscribers.map(sub => [
      sub.id, 
      sub.email, 
      new Date(sub.created_at).toLocaleDateString('en-GB')
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `freshmark_subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subscribers.length === 0) return alert('No subscribers to send to.');
    
    setSending(true);
    setEmailStatus({ type: '', text: '' });
    
    try {
      await api.post('/admin/newsletter/bulk-email', { subject, message });
      setEmailStatus({ type: 'success', text: `Emails successfully queued for ${subscribers.length} subscribers.` });
      setSubject('');
      setMessage('');
      setTimeout(() => setEmailStatus({ type: '', text: '' }), 5000);
    } catch (err: any) {
      setEmailStatus({ type: 'error', text: err.response?.data?.message || 'Failed to send bulk emails.' });
    } finally {
      setSending(false);
    }
  };

  const filteredSubscribers = subscribers.filter(sub => 
    sub.email.toLowerCase().includes(search.toLowerCase())
  );

  const inputClass = "w-full border border-slate-200 bg-white rounded-sm px-4 py-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-[#1A1C4B] focus:border-[#1A1C4B] transition-all text-slate-800";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Icon.Spinner className="w-8 h-8 text-[#1A1C4B]" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#1A1C4B] tracking-tight">Newsletter Management</h1>
          <p className="text-xs text-slate-500 font-medium mt-1">Manage subscriptions, export lists, and broadcast campaigns.</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold py-2 px-4 rounded-sm text-xs transition-colors shadow-sm flex items-center gap-2"
        >
          <Icon.Download className="w-4 h-4" />
          Export to CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Subscriber Table */}
        <div className="lg:col-span-2 bg-white rounded-md shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-[#1A1C4B]">
              <Icon.Mail className="w-5 h-5" />
              <h2 className="text-sm font-semibold">Active Subscribers ({subscribers.length})</h2>
            </div>
            
            <div className="relative w-full sm:w-64">
              <Icon.Search className="w-4 h-4 text-slate-400 absolute left-3 top-1.5 bottom-1.5 my-auto" />
              <input 
                type="text" 
                placeholder="Search emails..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-sm pl-9 pr-3 py-2 outline-none focus:border-slate-300 transition-colors"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Email Address</th>
                  <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Subscribed Date</th>
                  <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubscribers.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-400 font-medium">
                      No subscribers found.
                    </td>
                  </tr>
                ) : (
                  filteredSubscribers.map(sub => (
                    <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-3 text-xs font-semibold text-slate-700">{sub.email}</td>
                      <td className="px-5 py-3 text-xs text-slate-500 font-medium">
                        {new Date(sub.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button 
                          onClick={() => handleDelete(sub.id, sub.email)}
                          className="text-slate-400 hover:text-rose-500 p-1.5 rounded-sm transition-colors inline-block"
                          title="Delete Subscriber"
                        >
                          <Icon.Trash className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Bulk Email Composer */}
        <div className="lg:col-span-1 bg-white rounded-md shadow-sm border border-slate-200 p-6 sticky top-6">
          <h2 className="text-sm font-semibold text-[#1A1C4B] border-b border-slate-100 pb-4 mb-4 flex items-center gap-2">
            <Icon.Send className="w-4 h-4 text-[#f97316]" />
            Compose Broadcast
          </h2>

          {emailStatus.text && (
            <div className={`p-3 rounded-sm text-xs font-semibold border mb-4 ${emailStatus.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
              {emailStatus.text}
            </div>
          )}

          <form onSubmit={handleBulkEmail} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Subject Line</label>
              <input 
                type="text" 
                required 
                placeholder="e.g. Weekend Laundry Discount!"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className={inputClass} 
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Email Message</label>
              <textarea 
                required 
                rows={6}
                placeholder="Write your campaign message here..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                className={`${inputClass} resize-none`}
              ></textarea>
            </div>

            <div className="bg-slate-50 p-3 rounded-sm border border-slate-100 mb-4">
              <p className="text-[10px] text-slate-500 font-medium text-center">
                This message will be sent to all <strong>{subscribers.length}</strong> active subscribers.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={sending || subscribers.length === 0} 
              className="w-full bg-[#1A1C4B] hover:bg-[#25286a] text-white font-semibold py-2.5 rounded-sm text-xs uppercase tracking-wider shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {sending && <Icon.Spinner className="w-4 h-4" />}
              {sending ? 'Sending...' : 'Send Broadcast'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}