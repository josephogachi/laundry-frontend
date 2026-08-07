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

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const fetchMessages = async () => {
    try {
      const response = await api.get('/admin/contact-messages');
      setMessages(response.data);
    } catch (err) {
      console.error('Failed to fetch contact messages', err);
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
      fetchMessages();
    } catch (err) {
      alert('Failed to delete message.');
    }
  };

  if (loading) return <div className="py-10 text-slate-500 animate-pulse">Loading messages...</div>;

  const unreadCount = messages.filter(m => !m.read_at).length;

  return (
    <div className="w-full flex flex-col gap-6">
      
      {/* Header Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Inquiries</p>
            <p className="text-3xl font-black text-slate-800 dark:text-white mt-1">{messages.length}</p>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-indigo-600 dark:text-indigo-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Unread Messages</p>
            <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{unreadCount}</p>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-lg text-amber-600 dark:text-amber-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
        </div>
      </div>

      {/* Messages Table & Viewer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left List */}
        <div className={`lg:col-span-5 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden ${selectedMessage ? 'hidden lg:block' : 'block'}`}>
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white">
            Inbox
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700 overflow-y-auto max-h-[600px]">
            {messages.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-400">No messages received yet.</p>
            ) : (
              messages.map(msg => (
                <div 
                  key={msg.id} 
                  onClick={() => {
                    setSelectedMessage(msg);
                    if (!msg.read_at) handleMarkAsRead(msg.id);
                  }}
                  className={`p-4 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${selectedMessage?.id === msg.id ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`font-bold text-sm ${!msg.read_at ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'text-slate-800 dark:text-white'}`}>
                      {msg.name}
                    </span>
                    <span className="text-[10px] text-slate-400">{new Date(msg.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">{msg.subject || 'No Subject'}</p>
                  <p className="text-xs text-slate-400 truncate mt-1">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Details View */}
        <div className={`lg:col-span-7 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col justify-between ${!selectedMessage ? 'hidden lg:flex items-center justify-center min-h-[400px]' : 'flex'}`}>
          {selectedMessage ? (
            <div className="space-y-6 w-full">
              <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-4">
                <div>
                  <button onClick={() => setSelectedMessage(null)} className="lg:hidden text-xs text-indigo-600 font-bold mb-2 flex items-center gap-1">← Back to Inbox</button>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedMessage.subject || 'Inquiry'}</h3>
                  <p className="text-xs text-slate-400 mt-1">Received on {new Date(selectedMessage.created_at).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-3 py-2 rounded-lg transition-colors"
                >
                  Delete Message
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl space-y-2 text-sm">
                <p><strong className="text-slate-400 text-xs uppercase tracking-wider block">From:</strong> <span className="font-bold text-slate-800 dark:text-white">{selectedMessage.name}</span> ({selectedMessage.email})</p>
                {selectedMessage.phone && <p><strong className="text-slate-400 text-xs uppercase tracking-wider block">Phone:</strong> <span className="font-bold text-slate-800 dark:text-white">{selectedMessage.phone}</span></p>}
              </div>

              <div>
                <strong className="text-slate-400 text-xs uppercase tracking-wider block mb-2">Message:</strong>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap bg-white dark:bg-slate-800 p-4 border border-slate-100 dark:border-slate-700 rounded-xl">
                  {selectedMessage.message}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
              <p className="text-sm font-medium">Select a message from the inbox to read it.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}