'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';

const roleNames: Record<string, string> = {
  super_admin: 'System Controller',
  admin: 'Store Manager',
  frontdesk: 'Frontdesk',
  staff: 'Staff Member'
};

interface NotificationItem {
  id: string;
  data: {
    title: string;
    message: string;
    order_id?: number;
    type: string;
  };
  read_at: string | null;
  created_at: string;
}

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Home: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="9 22 9 12 15 12 15 22" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ShoppingCart: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  FileText: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="14 2 14 8 20 8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="13" x2="8" y2="13" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="17" x2="8" y2="17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="10 9 9 9 8 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Users: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Activity: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Layers: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="2 17 12 22 22 17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="2 12 12 17 22 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Settings: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Building: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Sun: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="21" x2="12" y2="23" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="1" y1="12" x2="3" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="21" y1="12" x2="23" y2="12" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Moon: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Bell: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  LogOut: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Menu: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 12h18M3 6h18M3 18h18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState<{ name: string; role: string; branch_name?: string } | null>(null);

  // Notification States
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifDropdownRef = useRef<HTMLDivElement>(null);

  // 1. Core Initialization (Auth & Theme)
  useEffect(() => {
    setMounted(true);
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/staff/login');
      return;
    } 

    const userData = localStorage.getItem('admin_user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }
    
    setIsCheckingAuth(false);

    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      document.documentElement.classList.add('dark');
      setTheme('dark');
    } else {
      document.documentElement.classList.remove('dark');
      setTheme('light');
    }
  }, [router]);

  // 2. Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const response = await api.get('/admin/notifications');
      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unread_count);
    } catch (err) {
      console.error('Failed to fetch notifications');
    }
  };

  useEffect(() => {
    if (!isCheckingAuth) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isCheckingAuth]);

  // 3. Live Clock
  useEffect(() => {
    const updateTime = () => setTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // 4. Close Notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Actions
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('admin_user');
    router.push('/staff/login');
  };

  const markAsRead = async (id: string, type: string) => {
    try {
      await api.post(`/admin/notifications/${id}/read`);
      fetchNotifications();
      if (type === 'order') {
        router.push('/admin/orders');
      }
      setShowNotifications(false);
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/admin/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  if (isCheckingAuth || !mounted) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex flex-col items-center justify-center text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-slate-900 dark:border-slate-600 dark:border-t-white mb-3"></div>
        <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Loading Workspace...</p>
      </div>
    );
  }

  const userInitials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex flex-col border-r border-slate-200 dark:border-slate-700 transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-6 font-semibold text-slate-900 dark:text-white text-base tracking-tight border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <span>FreshMark<span className="text-indigo-600 dark:text-indigo-400">.</span></span>
          <button className="lg:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" onClick={() => setIsMobileMenuOpen(false)}>
            <Icon.X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-3">Daily Operations</div>
          
          <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname === '/admin' ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
            <Icon.Home className="w-4 h-4" />
            Overview
          </Link>

          <Link href="/admin/orders" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname === '/admin/orders' ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
            <Icon.ShoppingCart className="w-4 h-4" />
            POS Checkout
          </Link>

          <Link href="/admin/orders/tracking" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/orders/tracking') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
            <Icon.FileText className="w-4 h-4" />
            Order Tracking
          </Link>

          <Link href="/admin/messages" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/messages') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
            <Icon.Mail className="w-4 h-4" />
            Contact Messages
          </Link>

          {(user?.role === 'admin' || user?.role === 'super_admin') && (
            <>
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-5 px-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">Management</div>
              
              <Link href="/admin/customers" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/customers') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                <Icon.Users className="w-4 h-4" />
                Customers (CRM)
              </Link>

              <Link href="/admin/operations" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/operations') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                <Icon.Activity className="w-4 h-4" />
                Finance & Operations
              </Link>

              <Link href="/admin/services" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/services') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                <Icon.Layers className="w-4 h-4" />
                Services & Pricing
              </Link>

              <Link href="/admin/staff" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/staff') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                <Icon.Users className="w-4 h-4" />
                Team & Staff
              </Link>

              <Link href="/admin/settings" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/settings') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                <Icon.Settings className="w-4 h-4" />
                Website CMS
              </Link>
            </>
          )}

          {user?.role === 'super_admin' && (
            <>
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-5 px-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">System Access</div>
              <Link href="/admin/branches" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 rounded-sm text-xs font-medium transition-colors ${pathname?.includes('/admin/branches') ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:text-slate-900 dark:hover:text-slate-200'}`}>
                <Icon.Building className="w-4 h-4" />
                Manage Branches
              </Link>
            </>
          )}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Topbar */}
        <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 lg:px-8 z-10 shrink-0">
          
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors" onClick={() => setIsMobileMenuOpen(true)}>
              <Icon.Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-slate-900 dark:text-white font-semibold capitalize text-sm tracking-tight hidden sm:block">
                {pathname?.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
              </h1>
              {user?.branch_name && (
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hidden sm:block uppercase tracking-wider">{user.branch_name}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            
            <div className="hidden md:flex items-center text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 tabular-nums">
              {time}
            </div>

            <div className="flex items-center gap-1 border-r border-slate-200 dark:border-slate-700 pr-3 sm:pr-4">
              
              <button onClick={toggleTheme} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-sm transition-colors" title="Toggle Theme">
                {theme === 'light' ? <Icon.Moon className="w-4 h-4" /> : <Icon.Sun className="w-4 h-4" />}
              </button>
              
              {/* Notifications Component */}
              <div className="relative" ref={notifDropdownRef}>
                <button 
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications) fetchNotifications();
                  }} 
                  className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-sm transition-colors relative" 
                  title="Notifications"
                >
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-600 text-white text-[9px] font-semibold flex items-center justify-center rounded-sm tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                  <Icon.Bell className="w-4 h-4" />
                </button>

                {/* Notifications Dropdown Panel */}
                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-50 overflow-hidden animate-in fade-in">
                    <div className="p-3.5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
                      <h3 className="font-semibold text-slate-900 dark:text-white text-xs">Alerts & Notifications</h3>
                      {unreadCount > 0 && (
                        <button onClick={markAllAsRead} className="text-[10px] uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 transition-colors">
                          Mark all read
                        </button>
                      )}
                    </div>
                    
                    <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center flex flex-col items-center">
                          <Icon.Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2 opacity-50" />
                          <p className="text-slate-500 text-xs font-medium">You're all caught up!</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                          {notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markAsRead(notif.id, notif.data.type)}
                              className={`p-3.5 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${!notif.read_at ? 'bg-slate-50/80 dark:bg-slate-700/30' : ''}`}
                            >
                              <div className="flex gap-2.5">
                                <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${!notif.read_at ? 'bg-indigo-600' : 'bg-transparent'}`}></div>
                                <div>
                                  <p className={`text-xs ${!notif.read_at ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                                    {notif.data.title}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                                    {notif.data.message}
                                  </p>
                                  <p className="text-[10px] text-slate-400 mt-1.5 uppercase font-semibold tracking-wider tabular-nums">
                                    {new Date(notif.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{user?.name || 'Loading...'}</span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {user?.role ? roleNames[user.role] || user.role : 'Staff'}
                </span>
              </div>
              <div className="h-8 w-8 rounded-sm bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-semibold text-xs border border-slate-200 dark:border-slate-600">
                {userInitials}
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-sm transition-colors"
                title="Sign out"
              >
                <Icon.LogOut className="w-4 h-4" />
              </button>
            </div>
            
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#F4F5F7] dark:bg-slate-900 custom-scrollbar">
          <div className="max-w-[1600px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
      
    </div>
  );
}