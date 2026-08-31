'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface BranchOwner {
  id: number;
  name: string;
  email: string;
  phone: string;
}

interface Branch {
  id: number;
  name: string;
  code: string;
  phone?: string;
  email?: string;
  address?: string;
  tax_number?: string;
  is_active: number | boolean;
  users_count?: number;
  users?: BranchOwner[];
  created_at: string;
}

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Building: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Edit: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  User: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  MapPin: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  CheckCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 4L12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  AlertCircle: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Spinner: (p: { className?: string }) => (
    <svg className={`animate-spin ${p.className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )
};

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  
  // Branch Form states
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [isActive, setIsActive] = useState(true);
  
  // Owner Form states
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  
  const [submitting, setSubmitting] = useState(false);

  // Notification Toast State
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchBranches = async () => {
    try {
      const response = await api.get('/admin/branches');
      setBranches(response.data);
    } catch (err) {
      setNotification({ type: 'error', message: 'Could not load branches.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const openCreateModal = () => {
    setEditingBranch(null);
    setName(''); setCode(''); setPhone(''); setEmail(''); setAddress(''); setTaxNumber(''); setIsActive(true);
    setOwnerName(''); setOwnerEmail(''); setOwnerPhone(''); setOwnerPassword('');
    setModalOpen(true);
  };

  const openEditModal = (branch: Branch) => {
    setEditingBranch(branch);
    setName(branch.name); setCode(branch.code); setPhone(branch.phone || ''); setEmail(branch.email || ''); setAddress(branch.address || ''); setTaxNumber(branch.tax_number || '');
    setIsActive(Boolean(branch.is_active));
    
    const owner = branch.users && branch.users.length > 0 ? branch.users[0] : null;
    setOwnerName(owner?.name || '');
    setOwnerEmail(owner?.email || '');
    setOwnerPhone(owner?.phone || '');
    setOwnerPassword('');
    
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingBranch) {
        const payload: any = {
          name, code: code.toUpperCase(), phone, email, address, tax_number: taxNumber, is_active: isActive,
        };
        if (ownerEmail !== editingBranch.users?.[0]?.email) payload.owner_email = ownerEmail;
        if (ownerPassword) payload.owner_password = ownerPassword;

        await api.put(`/admin/branches/${editingBranch.id}`, payload);
        setNotification({ type: 'success', message: 'Branch & Owner updated successfully.' });
      } else {
        await api.post('/admin/branches', {
          name, code: code.toUpperCase(), phone, email, address, tax_number: taxNumber,
          owner_name: ownerName, owner_email: ownerEmail, owner_phone: ownerPhone, owner_password: ownerPassword
        });
        setNotification({ type: 'success', message: 'Branch and Owner created successfully.' });
      }

      fetchBranches();
      setModalOpen(false);
    } catch (err: any) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to save branch.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('This will permanently delete this branch and lock out its owner. Are you sure?')) return;
    try {
      await api.delete(`/admin/branches/${id}`);
      setNotification({ type: 'success', message: 'Branch deleted successfully.' });
      fetchBranches();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to delete branch.' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center p-8 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm">Loading branches…</span>
        </div>
      </div>
    );
  }

  const inputClass = "w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-sm p-2.5 text-sm font-medium outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-all";

  return (
    <div className="w-full flex flex-col gap-6 relative bg-[#F4F5F7] dark:bg-slate-900 min-h-screen pb-12 font-sans">
      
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

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-md border border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Icon.Building className="w-5 h-5 text-slate-500" />
            Franchise & Branch Control
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Deploy new locations and assign Store Managers.</p>
        </div>
        <button 
          onClick={openCreateModal} 
          className="bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-sm text-sm transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
        >
          <Icon.Plus className="w-4 h-4" />
          Deploy New Branch
        </button>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {branches.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-800 rounded-md p-12 text-center border border-slate-200 dark:border-slate-700">
            <Icon.Building className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No branches deployed yet.</p>
          </div>
        ) : (
          branches.map(branch => {
            const owner = branch.users && branch.users.length > 0 ? branch.users[0] : null;
            const isSuspended = !branch.is_active;

            return (
              <div key={branch.id} className={`bg-white dark:bg-slate-800 rounded-md p-5 border ${isSuspended ? 'border-red-200 dark:border-red-900/50' : 'border-slate-200 dark:border-slate-700'} flex flex-col justify-between shadow-sm relative`}>
                
                {isSuspended && (
                  <div className="absolute top-4 right-4 bg-red-50 text-red-600 border border-red-200 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                    Suspended
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider">
                        {branch.code}
                      </span>
                      <h3 className={`text-base font-semibold mt-2 ${isSuspended ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {branch.name}
                      </h3>
                    </div>
                  </div>

                  {/* Owner Info Box */}
                  <div className="bg-slate-50 dark:bg-slate-900/40 rounded-sm p-3.5 border border-slate-200 dark:border-slate-700 mb-4">
                    <p className="text-[10px] uppercase font-semibold text-slate-500 mb-1 tracking-wider">Store Manager</p>
                    {owner ? (
                      <div>
                        <p className="font-semibold text-xs text-slate-900 dark:text-white">{owner.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{owner.email}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium">No Manager Assigned</p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Total Staff: <strong className="text-slate-900 dark:text-white tabular-nums">{branch.users_count || 0}</strong></span>
                  
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => openEditModal(branch)} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-1.5 rounded-sm transition-colors shadow-sm" title="Edit Branch">
                      <Icon.Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(branch.id)} className="bg-white border border-red-200 text-red-600 hover:bg-red-50 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400 p-1.5 rounded-sm transition-colors shadow-sm" title="Delete Branch">
                      <Icon.Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md max-w-xl w-full p-5 sm:p-6 shadow-xl border border-slate-200 dark:border-slate-700 my-8">
            
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {editingBranch ? 'Manage Branch & Owner' : 'Deploy New Branch'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* SECTION 1: BRANCH DETAILS */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-sm border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Icon.Building className="w-4 h-4 text-slate-500" />
                  Store Details
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Branch Name</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Westlands Branch" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Branch Code</label>
                    <input type="text" required value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. WST-01" className={`${inputClass} uppercase`} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">KRA Tax Number</label>
                    <input type="text" value={taxNumber} onChange={e => setTaxNumber(e.target.value)} placeholder="P05..." className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Location Address</label>
                    <input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Street Address" className={inputClass} />
                  </div>
                </div>
              </div>

              {/* SECTION 2: OWNER DETAILS */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-sm border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Icon.User className="w-4 h-4 text-slate-500" />
                  Store Manager Details
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Manager Name</label>
                    <input type="text" required={!editingBranch} disabled={!!editingBranch} value={ownerName} onChange={e => setOwnerName(e.target.value)} className={`${inputClass} disabled:opacity-50`} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Manager Phone</label>
                    <input type="text" required={!editingBranch} disabled={!!editingBranch} value={ownerPhone} onChange={e => setOwnerPhone(e.target.value)} className={`${inputClass} disabled:opacity-50`} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Login Email</label>
                    <input type="email" required={!editingBranch} value={ownerEmail} onChange={e => setOwnerEmail(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      {editingBranch ? 'Reset Password (Optional)' : 'Initial Password'}
                    </label>
                    <input type="text" required={!editingBranch} minLength={6} value={ownerPassword} onChange={e => setOwnerPassword(e.target.value)} placeholder={editingBranch ? "Leave blank to keep current" : "Min 6 characters"} className={inputClass} />
                  </div>
                </div>
              </div>

              {/* SECTION 3: SUBSCRIPTION / ACTIVE STATUS */}
              {editingBranch && (
                <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/40 p-4 rounded-sm border border-slate-200 dark:border-slate-700">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Branch Operational Status</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Suspend branch to lock out all staff and prevent new orders.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={isActive} onChange={() => setIsActive(!isActive)} />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              )}

              <div className="pt-2 flex gap-3 border-t border-slate-100 dark:border-slate-700">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-sm text-sm hover:bg-slate-50 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-sm transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {submitting && <Icon.Spinner className="w-4 h-4" />}
                  {editingBranch ? 'Save Changes' : 'Deploy Branch & Manager'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}