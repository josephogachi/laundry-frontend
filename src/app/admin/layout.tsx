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
  
  Star: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" strokeLinecap="round" strokeLinejoin="round" />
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
  BarChart: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="18" y1="20" x2="18" y2="10" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="20" x2="12" y2="4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6" y1="20" x2="6" y2="14" strokeLinecap="round" strokeLinejoin="round" />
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
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-[#f97316] mb-3"></div>
        <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Loading Workspace...</p>
      </div>
    );
  }

  const userInitials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const NavItem = ({ href, icon: IconComp, label, exact = false }: { href: string, icon: any, label: string, exact?: boolean }) => {
    const isActive = exact ? pathname === href : pathname?.includes(href);
    return (
      <Link 
        href={href} 
        onClick={() => setIsMobileMenuOpen(false)} 
        className={`flex items-center gap-3 px-4 py-2.5 rounded-md text-xs font-semibold transition-all duration-200 group relative ${
          isActive 
            ? 'bg-[#1A1C4B] text-white shadow-md dark:bg-slate-700' 
            : 'text-slate-600 dark:text-slate-400 hover:bg-[#1A1C4B]/5 dark:hover:bg-slate-700/50 hover:text-[#1A1C4B] dark:hover:text-white'
        }`}
      >
        <IconComp className={`w-4 h-4 transition-colors ${isActive ? 'text-[#f97316]' : 'group-hover:text-[#f97316]'}`} />
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-slate-900 flex font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
{/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 flex flex-col border-r border-slate-200 dark:border-slate-700 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static shadow-xl lg:shadow-none ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Sidebar Header (Logo) */}
        <div className="h-16 shrink-0 flex items-center justify-between px-6 font-bold text-lg tracking-tight border-b border-slate-200 dark:border-slate-700">
          <span className="text-[#1A1C4B] dark:text-white">FreshMark<span className="text-[#f97316]">.</span></span>
          <button className="lg:hidden text-slate-400 hover:text-[#f97316] transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
            <Icon.X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 px-4">Daily Operations</div>
          
          <NavItem href="/admin" icon={Icon.Home} label="Overview" exact />
          <NavItem href="/admin/orders" icon={Icon.ShoppingCart} label="POS Checkout" exact />
          <NavItem href="/admin/orders/tracking" icon={Icon.FileText} label="Order Tracking" />
          <NavItem href="/admin/messages" icon={Icon.Mail} label="Contact Messages" />

          {(user?.role === 'admin' || user?.role === 'super_admin') && (
            <>
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 mt-6 px-4 pt-4 border-t border-slate-100 dark:border-slate-700/60">Management</div>
              
              <NavItem href="/admin/reports" icon={Icon.BarChart} label="Reports & Analytics" />
              <NavItem href="/admin/customers" icon={Icon.Users} label="Customers (CRM)" />
              <NavItem href="/admin/reviews" icon={Icon.Star} label="Customer Reviews" />
              <NavItem href="/admin/operations" icon={Icon.Activity} label="Finance & Operations" />
              <NavItem href="/admin/services" icon={Icon.Layers} label="Services & Pricing" />
              <NavItem href="/admin/staff" icon={Icon.Users} label="Team & Staff" />
              <NavItem href="/admin/settings" icon={Icon.Settings} label="Website CMS" />
              <NavItem href="/admin/newsletter" icon={Icon.Mail} label="Newsletter Subscribers" />
            </>
          )}

          {user?.role === 'super_admin' && (
            <>
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 mt-6 px-4 pt-4 border-t border-slate-100 dark:border-slate-700/60">System Access</div>
              <NavItem href="/admin/branches" icon={Icon.Building} label="Manage Branches" />
            </>
          )}
        </nav>
      

        {/* Lower Sidebar (Profile & Logout) */}
        <div className="shrink-0 p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-sm bg-[#1A1C4B] dark:bg-slate-700 border border-[#1A1C4B]/10 flex items-center justify-center text-white font-bold text-xs shadow-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-[#f97316] opacity-10"></div>
                <span className="relative z-10">{userInitials}</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-[#1A1C4B] dark:text-white truncate max-w-[110px]">{user?.name || 'Loading...'}</span>
                <span className="text-[10px] font-semibold text-[#f97316] uppercase tracking-wider truncate max-w-[110px]">
                  {user?.role ? roleNames[user.role] || user.role : 'Staff'}
                </span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-white hover:bg-red-500 dark:hover:bg-red-600 rounded-sm transition-all border border-transparent hover:border-red-600 dark:hover:border-red-500 shadow-sm hover:shadow-md bg-white dark:bg-slate-800 dark:border-slate-700"
              title="Sign out"
            >
              <Icon.LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        
        {/* Topbar */}
        <header className="h-16 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 lg:px-6 z-30 shrink-0">
          
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-[#f97316] transition-colors" onClick={() => setIsMobileMenuOpen(true)}>
              <Icon.Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[#1A1C4B] dark:text-white font-bold capitalize text-sm tracking-tight hidden sm:block">
                {pathname?.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
              </h1>
              {user?.branch_name && (
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 hidden sm:block uppercase tracking-wider">{user.branch_name}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            
            <div className="hidden md:flex items-center text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 tabular-nums shadow-inner uppercase tracking-wider">
              {time}
            </div>

            <div className="flex items-center gap-1">
              <button 
                onClick={toggleTheme} 
                className="p-2 text-slate-400 hover:bg-[#1A1C4B]/5 dark:hover:bg-slate-700 hover:text-[#f97316] rounded-sm transition-colors" 
                title="Toggle Theme"
              >
                {theme === 'light' ? <Icon.Moon className="w-4 h-4" /> : <Icon.Sun className="w-4 h-4" />}
              </button>
              
              {/* Notifications Component */}
              <div className="relative" ref={notifDropdownRef}>
                <button 
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications) fetchNotifications();
                  }} 
                  className="p-2 text-slate-400 hover:bg-[#1A1C4B]/5 dark:hover:bg-slate-700 hover:text-[#f97316] rounded-sm transition-colors relative" 
                  title="Notifications"
                >
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#f97316] text-white text-[9px] font-bold flex items-center justify-center rounded-sm tabular-nums shadow-sm border border-white dark:border-slate-800">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                  <Icon.Bell className="w-4 h-4" />
                </button>

                {/* Notifications Dropdown Panel */}
                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-md shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-3.5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
                      <h3 className="font-bold text-[#1A1C4B] dark:text-white text-xs">Alerts & Notifications</h3>
                      {unreadCount > 0 && (
                        <button onClick={markAllAsRead} className="text-[10px] uppercase tracking-wider font-bold text-[#f97316] hover:text-[#ea580c] transition-colors">
                          Mark all read
                        </button>
                      )}
                    </div>
                    
                    <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center flex flex-col items-center">
                          <Icon.Bell className="w-8 h-8 text-slate-200 dark:text-slate-700 mb-3" />
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">You're all caught up!</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                          {notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markAsRead(notif.id, notif.data.type)}
                              className={`p-4 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${!notif.read_at ? 'bg-indigo-50/30 dark:bg-[#1A1C4B]/20' : ''}`}
                            >
                              <div className="flex gap-3">
                                <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 shadow-sm ${!notif.read_at ? 'bg-[#f97316]' : 'bg-transparent'}`}></div>
                                <div>
                                  <p className={`text-xs ${!notif.read_at ? 'font-bold text-[#1A1C4B] dark:text-white' : 'font-semibold text-slate-700 dark:text-slate-300'}`}>
                                    {notif.data.title}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2 font-medium">
                                    {notif.data.message}
                                  </p>
                                  <p className="text-[9px] text-slate-400 mt-2 uppercase font-bold tracking-widest tabular-nums">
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