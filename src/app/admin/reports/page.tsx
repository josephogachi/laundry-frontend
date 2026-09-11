'use client';

import { useState } from 'react';

// --- Uniform Line-Icon Set ---
const Icon = {
  BarChart: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="18" y1="20" x2="18" y2="10" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="20" x2="12" y2="4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6" y1="20" x2="6" y2="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Calendar: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="2" x2="16" y2="6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="8" y1="2" x2="8" y2="6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="10" x2="21" y2="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  DollarSign: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="12" y1="1" x2="12" y2="23" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Archive: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polyline points="21 8 21 21 3 21 3 8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="1" y="3" width="22" height="5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="10" y1="12" x2="14" y2="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Users: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  PDF: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v6h6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 13H8v4h2a1 1 0 001-1v-2a1 1 0 00-1-1zM14 13h-2v4h2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  CSV: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v6h6M8 13v4M12 13v4M16 13v4M8 15h8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function AdminReportsPage() {
  const [dateFilter, setDateFilter] = useState('this_month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [isExporting, setIsExporting] = useState<string | null>(null);

  // Simulated export function (Will be replaced with actual API call)
  const handleExport = (reportId: string, format: 'pdf' | 'csv') => {
    setIsExporting(`${reportId}-${format}`);
    
    // Build the query string
    const baseUrl = 'https://api.freshmarkdrycleaners.co.ke/api/admin/reports/export';
    let query = `?type=${reportId}&format=${format}&filter=${dateFilter}`;
    
    if (dateFilter === 'custom') {
      if (!customStart || !customEnd) {
        alert("Please select both start and end dates for custom ranges.");
        setIsExporting(null);
        return;
      }
      query += `&start_date=${customStart}&end_date=${customEnd}`;
    }

    // Trigger the download by opening the URL
    // (Assuming your API validates the session via cookies. If using Bearer tokens, 
    // you'll need to pass the token as a query parameter or use a Blob fetch approach).
    window.location.href = baseUrl + query;
    
    // Remove spinner after a brief delay
    setTimeout(() => setIsExporting(null), 1500);
  };

  const inputClass = "border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  // Data structure for the report cards
  const reportCategories = [
    {
      title: "Financial & Revenue",
      icon: <Icon.DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      reports: [
        { id: 'sales_summary', title: 'Sales & Revenue Summary', desc: 'Total income grouped by payment methods (Cash, M-Pesa, Card) and overall revenue trends.' },
        { id: 'profit_loss', title: 'Income vs. Expenses (P&L)', desc: 'Net profit calculation showing total incoming revenue minus recorded operating expenses.' },
        { id: 'debtors', title: 'Outstanding Balances (Debtors)', desc: 'List of customers with unpaid balances for collected garments or active credit accounts.' },
        { id: 'tax_vat', title: 'Tax & VAT Summary', desc: 'Total taxable income and estimated VAT collected for accounting and KRA compliance.' },
      ]
    },
    {
      title: "Operations & Inventory",
      icon: <Icon.Archive className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      reports: [
        { id: 'uncollected', title: 'Uncollected / Abandoned Garments', desc: 'Orders marked as "Ready" for over 30 days that have not been picked up or paid for.' },
        { id: 'service_popularity', title: 'Service Popularity Breakdown', desc: 'Analysis of which services (e.g., Wash & Fold, Dry Clean, Ironing) generate the most volume.' },
        { id: 'turnaround', title: 'Average Turnaround Time', desc: 'Measures the time taken from order creation to "Ready for Collection" to identify bottlenecks.' },
      ]
    },
    {
      title: "Customer Insights",
      icon: <Icon.Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />,
      reports: [
        { id: 'top_customers', title: 'Top Customers (Loyalty)', desc: 'Highest spending and most frequent customers over the selected period.' },
        { id: 'customer_retention', title: 'New vs. Returning Customers', desc: 'Tracks how many new registrations converted into repeat clients.' },
      ]
    }
  ];

  return (
    <div className="w-full h-full pb-12 bg-[#F4F5F7] dark:bg-slate-900 min-h-screen">
      
      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.BarChart className="w-5 h-5 text-slate-500" />
            Reports & Analytics
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
            Generate financial, operational, and customer insights in PDF or CSV formats.
          </p>
        </div>
      </div>

      {/* Global Date Filter */}
      <div className="mb-8 bg-white dark:bg-slate-800 p-5 rounded-md border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-4">
          <Icon.Calendar className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Global Date Filter</h2>
        </div>
        
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-full sm:w-48">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Quick Select</label>
            <select 
              value={dateFilter} 
              onChange={(e) => setDateFilter(e.target.value)} 
              className={inputClass + " w-full"}
            >
              <option value="today">Today</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="this_year">This Year</option>
              <option value="all_time">All Time</option>
              <option value="custom">Custom Range...</option>
            </select>
          </div>

          {dateFilter === 'custom' && (
            <>
              <div className="w-full sm:w-40 animate-in fade-in zoom-in duration-200">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Start Date</label>
                <input 
                  type="date" 
                  value={customStart} 
                  onChange={(e) => setCustomStart(e.target.value)} 
                  className={inputClass + " w-full"} 
                />
              </div>
              <div className="w-full sm:w-40 animate-in fade-in zoom-in duration-200">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">End Date</label>
                <input 
                  type="date" 
                  value={customEnd} 
                  onChange={(e) => setCustomEnd(e.target.value)} 
                  className={inputClass + " w-full"} 
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Report Categories Grid */}
      <div className="space-y-8">
        {reportCategories.map((category, catIdx) => (
          <div key={catIdx} className="space-y-4">
            
            {/* Category Header */}
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200 dark:border-slate-700">
              {category.icon}
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">{category.title}</h2>
            </div>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
              {category.reports.map((report) => (
                <div key={report.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md p-5 flex flex-col h-full transition-shadow hover:shadow-sm">
                  
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">{report.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                      {report.desc}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/60 mt-auto">
                    <button 
                      onClick={() => handleExport(report.id, 'pdf')}
                      disabled={isExporting !== null}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-700 dark:text-red-400 text-xs font-semibold rounded-sm transition-colors border border-red-100 dark:border-red-900/30 disabled:opacity-50"
                    >
                      {isExporting === `${report.id}-pdf` ? (
                        <><Icon.Spinner className="w-3.5 h-3.5" /> Generating...</>
                      ) : (
                        <><Icon.PDF className="w-3.5 h-3.5" /> Export PDF</>
                      )}
                    </button>

                    <button 
                      onClick={() => handleExport(report.id, 'csv')}
                      disabled={isExporting !== null}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold rounded-sm transition-colors border border-emerald-100 dark:border-emerald-900/30 disabled:opacity-50"
                    >
                      {isExporting === `${report.id}-csv` ? (
                        <><Icon.Spinner className="w-3.5 h-3.5" /> Generating...</>
                      ) : (
                        <><Icon.CSV className="w-3.5 h-3.5" /> Export CSV</>
                      )}
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}