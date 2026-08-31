'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject?: string;
  phone?: string;
  message: string;
  read_at?: string;
  created_at: string;
}

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Inbox: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ArrowLeft: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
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

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  
  // Notification State for uniform feedback
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchMessages = async () => {
    try {
      const response = await api.get('/admin/contact-messages');
      setMessages(response.data);
    } catch (err) {
      console.error('Failed to fetch contact messages', err);
      setNotification({ type: 'error', message: 'Failed to fetch contact messages.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.put(`/admin/contact-messages/${id}/read`);
      fetchMessages();
    } catch (err) {
      console.error('Failed to mark message as read', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
      await api.delete(`/admin/contact-messages/${id}`);
      if (selectedMessage?.id === id) setSelectedMessage(null);
      setNotification({ type: 'success', message: 'Message deleted successfully.' });
      fetchMessages();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to delete message.' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center p-8 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm">Loading messages…</span>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter(m => !m.read_at).length;

  return (
    <div className="w-full flex flex-col gap-6 bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-12 font-sans">
      
      {/* Unified Notification Toast */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-md shadow-lg border animate-in fade-in slide-in-from-top-4 ${
          notification.type === 'success' 
            ? 'bg-white border-emerald-200 text-emerald-800 dark:bg-slate-800 dark:border-emerald-500/30 dark:text-emerald-400' 
            : 'bg-white border-red-200 text-red-800 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400'
        }`}>
          {notification.type === 'success' ? <Icon.CheckCircle className="w-5 h-5" /> : <Icon.AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-medium">{notification.message}</p>
        </div>
      )}

      {/* Header Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Inquiries</p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">{messages.length}</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-sm text-slate-600 dark:text-slate-300">
            <Icon.Inbox className="w-5 h-5" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Unread Messages</p>
            <p className="text-2xl font-semibold text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">{unreadCount}</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-sm text-indigo-600 dark:text-indigo-400">
            <Icon.Mail className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Messages Table & Viewer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left List */}
        <div className={`lg:col-span-5 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col ${selectedMessage ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 font-semibold text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/40">
            Inbox
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50 overflow-y-auto max-h-[600px] custom-scrollbar flex-1">
            {messages.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No messages received yet.</p>
            ) : (
              messages.map(msg => (
                <div 
                  key={msg.id} 
                  onClick={() => {
                    setSelectedMessage(msg);
                    if (!msg.read_at) handleMarkAsRead(msg.id);
                  }}
                  className={`p-4 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${selectedMessage?.id === msg.id ? 'bg-slate-100/70 dark:bg-slate-700/40' : ''}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-sm ${!msg.read_at ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300 font-medium'}`}>
                      {msg.name}
                    </span>
                    <span className="text-[10px] text-slate-400 tabular-nums">{new Date(msg.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">{msg.subject || 'No Subject'}</p>
                  <p className="text-xs text-slate-400 truncate mt-1">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Details View */}
        <div className={`lg:col-span-7 bg-white dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 p-5 sm:p-6 flex flex-col justify-between ${!selectedMessage ? 'hidden lg:flex items-center justify-center min-h-[400px]' : 'flex'}`}>
          {selectedMessage ? (
            <div className="space-y-6 w-full">
              <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-4">
                <div>
                  <button onClick={() => setSelectedMessage(null)} className="lg:hidden text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                    <Icon.ArrowLeft className="w-3.5 h-3.5" /> Back to Inbox
                  </button>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{selectedMessage.subject || 'Inquiry'}</h3>
                  <p className="text-xs text-slate-500 mt-1">Received on {new Date(selectedMessage.created_at).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="bg-white border border-red-200 text-red-600 hover:bg-red-50 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10 text-xs font-semibold px-3 py-2 rounded-sm transition-colors flex items-center gap-1.5"
                >
                  <Icon.Trash className="w-3.5 h-3.5" /> Delete
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-sm border border-slate-200 dark:border-slate-700 space-y-2 text-sm">
                <p><strong className="text-slate-500 text-[10px] uppercase tracking-wider block">From:</strong> <span className="font-medium text-slate-900 dark:text-white">{selectedMessage.name}</span> ({selectedMessage.email})</p>
                {selectedMessage.phone && <p><strong className="text-slate-500 text-[10px] uppercase tracking-wider block">Phone:</strong> <span className="font-medium text-slate-900 dark:text-white">{selectedMessage.phone}</span></p>}
              </div>

              <div>
                <strong className="text-slate-500 text-[10px] uppercase tracking-wider block mb-2">Message:</strong>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-700 rounded-sm">
                  {selectedMessage.message}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400 p-8">
              <Icon.Mail className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium text-slate-500">Select a message from the inbox to read it.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}