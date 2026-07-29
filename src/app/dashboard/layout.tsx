'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Basic auth check: If no token exists, boot them to login.
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/staff/login');
    } else {
      setIsCheckingAuth(false);
    }
  }, [router]);

  if (isCheckingAuth) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-500">Verifying session...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900">
      
      {/* Sidebar (Filament Dark Style) */}
      <aside className="w-64 bg-gray-900 text-gray-300 flex flex-col shadow-xl z-20">
        <div className="h-16 flex items-center px-6 font-black text-white text-xl tracking-tight border-b border-gray-800">
          AdminPanel.
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-4 px-2">Management</div>
          
          <Link 
            href="/dashboard" 
            className={`block px-3 py-2 rounded-lg transition-colors ${pathname === '/dashboard' ? 'bg-blue-600 text-white' : 'hover:bg-gray-800 hover:text-white'}`}
          >
            Overview
          </Link>
          
          <Link 
            href="/dashboard/admin/services" 
            className={`block px-3 py-2 rounded-lg transition-colors ${pathname?.includes('/admin/services') ? 'bg-blue-600 text-white' : 'hover:bg-gray-800 hover:text-white'}`}
          >
            Services & Pricing
          </Link>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm z-10">
          <h1 className="text-gray-800 font-semibold capitalize">
            {pathname?.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
          </h1>
          
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              A
            </div>
            <button 
              onClick={() => {
                localStorage.removeItem('auth_token');
                router.push('/staff/login');
              }}
              className="text-sm font-medium text-gray-500 hover:text-red-600 transition-colors"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-8">
          {children}
        </main>
      </div>
      
    </div>
  );
}