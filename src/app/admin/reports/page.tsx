'use client';

import { useState } from 'react';
import api from '@/lib/api';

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
  Table: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="9" x2="21" y2="9" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="15" x2="21" y2="15" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="9" y1="3" x2="9" y2="21" strokeLinecap="round" strokeLinejoin="round" />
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
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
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

  // Table Preview States
  const [activePreviewReport, setActivePreviewReport] = useState<{ id: string; title: string } | null>(null);
  const [previewData, setPreviewData] = useState<{ headers: string[]; rows: any[]; summary: any } | null>(null);
  const [isLoadingTable, setIsLoadingTable] = useState(false);

  // Fetch Table Preview Data
  const handleViewTable = async (reportId: string, reportTitle: string) => {
    setActivePreviewReport({ id: reportId, title: reportTitle });
    setIsLoadingTable(true);
    setPreviewData(null);

    let query = `/admin/reports/export?type=${reportId}&format=json&filter=${dateFilter}`;
    if (dateFilter === 'custom') {
      if (!customStart || !customEnd) {
        alert("Please select both start and end dates for custom ranges.");
        setIsLoadingTable(false);
        setActivePreviewReport(null);
        return;
      }
      query += `&start_date=${customStart}&end_date=${customEnd}`;
    }

    try {
      const response = await api.get(query);
      setPreviewData(response.data);
    } catch (error) {
      console.error('Failed to load table preview', error);
      alert('Failed to load table preview.');
    } finally {
      setIsLoadingTable(false);
    }
  };

  // Export File (PDF or CSV)
  const handleExport = async (reportId: string, format: 'pdf' | 'csv') => {
    setIsExporting(`${reportId}-${format}`);
    
    let query = `/admin/reports/export?type=${reportId}&format=${format}&filter=${dateFilter}`;
    if (dateFilter === 'custom') {
      query += `&start_date=${customStart}&end_date=${customEnd}`;
    }

    try {
      const response = await api.get(query, { responseType: 'blob' });
      const blob = new Blob([response.data], { 
        type: format === 'pdf' ? 'application/pdf' : 'text/csv' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportId}_${new Date().toISOString().slice(0, 10)}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed', error);
      alert('Failed to generate report export.');
    } finally {
      setIsExporting(null);
    }
  };

  const inputClass = "border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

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
            View live data tables, then export as branded PDFs or CSV spreadsheets.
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

      {/* LIVE TABLE PREVIEW SECTION (Appears when a report is selected) */}
      {activePreviewReport && (
        <div className="mb-8 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-900 text-white p-4 sm:p-5 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <Icon.Table className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-semibold">{activePreviewReport.title} — Preview Table</h3>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => handleExport(activePreviewReport.id, 'pdf')}
                disabled={isExporting !== null}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-1.5 px-3 rounded-sm flex items-center gap-1.5 transition-colors"
              >
                <Icon.PDF className="w-3.5 h-3.5" /> PDF
              </button>
              <button 
                onClick={() => handleExport(activePreviewReport.id, 'csv')}
                disabled={isExporting !== null}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-1.5 px-3 rounded-sm flex items-center gap-1.5 transition-colors"
              >
                <Icon.CSV className="w-3.5 h-3.5" /> CSV
              </button>
              <button 
                onClick={() => { setActivePreviewReport(null); setPreviewData(null); }}
                className="text-slate-400 hover:text-white p-1 transition-colors ml-2"
                aria-label="Close Preview"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-5">
            {isLoadingTable ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500 gap-3">
                <Icon.Spinner className="w-6 h-6 text-indigo-600" />
                <span className="text-sm font-medium">Loading report records...</span>
              </div>
            ) : previewData && previewData.rows && previewData.rows.length > 0 ? (
              <div>
                <div className="overflow-x-auto max-h-[450px] custom-scrollbar">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 sticky top-0">
                        {previewData.headers.map((header: string, idx: number) => (
                          <th key={idx} className="p-3 font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                      {previewData.rows.map((row: any[], rowIdx: number) => (
                        <tr key={rowIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors">
                          {row.map((cell: any, cellIdx: number) => (
                            <td key={cellIdx} className="p-3 text-slate-600 dark:text-slate-300 font-normal whitespace-nowrap">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Summary Section inside Preview */}
                {previewData.summary && Object.keys(previewData.summary).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-6 justify-end bg-slate-50 dark:bg-slate-900/40 p-4 rounded-sm">
                    {Object.entries(previewData.summary).map(([label, val]: [string, any], sIdx: number) => (
                      <div key={sIdx} className="text-right">
                        <span className="block text-xs text-slate-400 uppercase tracking-wider">{label}</span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{val}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <p className="text-sm font-medium">No records found for the selected date range.</p>
              </div>
            )}
          </div>
        </div>
      )}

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
                  <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-700/60 mt-auto">
                    <button 
                      onClick={() => handleViewTable(report.id, report.title)}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-xs font-semibold rounded-sm transition-colors border border-indigo-100 dark:border-indigo-900/30"
                    >
                      <Icon.Table className="w-3.5 h-3.5" /> View Table Preview
                    </button>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleExport(report.id, 'pdf')}
                        disabled={isExporting !== null}
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-700 dark:text-red-400 text-xs font-semibold rounded-sm transition-colors border border-red-100 dark:border-red-900/30 disabled:opacity-50"
                      >
                        {isExporting === `${report.id}-pdf` ? (
                          <><Icon.Spinner className="w-3.5 h-3.5" />...</>
                        ) : (
                          <><Icon.PDF className="w-3.5 h-3.5" /> PDF</>
                        )}
                      </button>

                      <button 
                        onClick={() => handleExport(report.id, 'csv')}
                        disabled={isExporting !== null}
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold rounded-sm transition-colors border border-emerald-100 dark:border-emerald-900/30 disabled:opacity-50"
                      >
                        {isExporting === `${report.id}-csv` ? (
                          <><Icon.Spinner className="w-3.5 h-3.5" />...</>
                        ) : (
                          <><Icon.CSV className="w-3.5 h-3.5" /> CSV</>
                        )}
                      </button>
                    </div>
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