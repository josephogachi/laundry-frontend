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
  users?: BranchOwner[]; // Array containing the owner
  created_at: string;
}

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
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchBranches = async () => {
    try {
      const response = await api.get('/admin/branches');
      setBranches(response.data);
    } catch (err) {
      setError('Could not load branches.');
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
    setError(''); setSuccessMsg('');
    setModalOpen(true);
  };

  const openEditModal = (branch: Branch) => {
    setEditingBranch(branch);
    setName(branch.name); setCode(branch.code); setPhone(branch.phone || ''); setEmail(branch.email || ''); setAddress(branch.address || ''); setTaxNumber(branch.tax_number || '');
    setIsActive(Boolean(branch.is_active));
    
    // Load existing owner data if available
    const owner = branch.users && branch.users.length > 0 ? branch.users[0] : null;
    setOwnerName(owner?.name || '');
    setOwnerEmail(owner?.email || '');
    setOwnerPhone(owner?.phone || '');
    setOwnerPassword(''); // Keep blank unless they want to reset it
    
    setError(''); setSuccessMsg('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError(''); setSuccessMsg('');

    try {
      if (editingBranch) {
        // UPDATE PAYLOAD
        const payload: any = {
          name, code: code.toUpperCase(), phone, email, address, tax_number: taxNumber, is_active: isActive,
        };
        // Only send owner updates if they typed something
        if (ownerEmail !== editingBranch.users?.[0]?.email) payload.owner_email = ownerEmail;
        if (ownerPassword) payload.owner_password = ownerPassword;

        await api.put(`/admin/branches/${editingBranch.id}`, payload);
        setSuccessMsg('Branch & Owner updated successfully!');
      } else {
        // CREATE PAYLOAD
        await api.post('/admin/branches', {
          name, code: code.toUpperCase(), phone, email, address, tax_number: taxNumber,
          owner_name: ownerName, owner_email: ownerEmail, owner_phone: ownerPhone, owner_password: ownerPassword
        });
        setSuccessMsg('Branch and Owner created successfully!');
      }

      fetchBranches();
      setTimeout(() => setModalOpen(false), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save branch.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('This will permanently delete this branch and lock out its owner. Are you sure?')) return;
    try {
      await api.delete(`/admin/branches/${id}`);
      fetchBranches();
    } catch (err) {
      alert('Failed to delete branch.');
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent"></div></div>;

  return (
    <div className="w-full flex flex-col gap-8 pb-10">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Franchise & Branch Control</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Deploy new locations and assign Store Managers.</p>
        </div>
        <button onClick={openCreateModal} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md text-sm flex items-center gap-2">
          <span>+ Deploy New Branch</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {branches.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
            <p className="text-slate-400 text-sm">No branches deployed yet.</p>
          </div>
        ) : (
          branches.map(branch => {
            const owner = branch.users && branch.users.length > 0 ? branch.users[0] : null;
            const isSuspended = !branch.is_active;

            return (
              <div key={branch.id} className={`bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border ${isSuspended ? 'border-red-200 dark:border-red-900/50' : 'border-slate-200 dark:border-slate-700'} flex flex-col relative overflow-hidden group`}>
                
                {isSuspended && (
                  <div className="absolute top-4 right-4 bg-red-100 text-red-600 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md">
                    Suspended
                  </div>
                )}

                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-md">
                      {branch.code}
                    </span>
                    <h3 className={`text-lg font-black mt-2 ${isSuspended ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {branch.name}
                    </h3>
                  </div>
                  <div className="flex gap-1 z-10">
                    <button onClick={() => openEditModal(branch)} className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 dark:bg-slate-900 rounded-lg transition-colors">✏️</button>
                    <button onClick={() => handleDelete(branch.id)} className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 dark:bg-slate-900 rounded-lg transition-colors">🗑️</button>
                  </div>
                </div>

                {/* Owner Info Box */}
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 border border-slate-100 dark:border-slate-700/50 mb-4">
                  <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-wider">Store Manager</p>
                  {owner ? (
                    <div>
                      <p className="font-bold text-sm text-slate-700 dark:text-slate-200">{owner.name}</p>
                      <p className="text-xs text-slate-500">{owner.email}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-red-500 font-medium">No Manager Assigned</p>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Total Staff Members:</span>
                  <span className="font-black text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-lg">
                    {branch.users_count || 0}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 dark:border-slate-700 my-8">
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {editingBranch ? 'Manage Branch & Owner' : 'Deploy New Branch'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-bold mb-4">{error}</div>}
            {successMsg && <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl text-sm font-bold mb-4">{successMsg}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* SECTION 1: BRANCH DETAILS */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-4 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                  Store Details
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Branch Name</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Westlands Branch" className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Branch Code</label>
                    <input type="text" required value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. WST-01" className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 uppercase" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">KRA Tax Number</label>
                    <input type="text" value={taxNumber} onChange={e => setTaxNumber(e.target.value)} placeholder="P05..." className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Location</label>
                    <input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Street Address" className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>

              {/* SECTION 2: OWNER DETAILS */}
              <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-500/20">
                <h3 className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-4 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                  Store Manager Details
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Manager Name</label>
                    <input type="text" required={!editingBranch} disabled={!!editingBranch} value={ownerName} onChange={e => setOwnerName(e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Manager Phone</label>
                    <input type="text" required={!editingBranch} disabled={!!editingBranch} value={ownerPhone} onChange={e => setOwnerPhone(e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Login Email</label>
                    <input type="email" required={!editingBranch} value={ownerEmail} onChange={e => setOwnerEmail(e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      {editingBranch ? 'Reset Password (Optional)' : 'Initial Password'}
                    </label>
                    <input type="text" required={!editingBranch} minLength={6} value={ownerPassword} onChange={e => setOwnerPassword(e.target.value)} placeholder={editingBranch ? "Leave blank to keep current" : "Min 6 characters"} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>

              {/* SECTION 3: SUBSCRIPTION / ACTIVE STATUS */}
              {editingBranch && (
                <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Branch Operational Status</h3>
                    <p className="text-xs text-slate-500 mt-1">Suspend branch to lock out all staff and prevent new orders.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={isActive} onChange={() => setIsActive(!isActive)} />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-3 rounded-xl font-bold text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black px-8 py-3 rounded-xl transition-all shadow-md text-sm tracking-wide disabled:bg-slate-300">
                  {submitting ? 'Processing...' : editingBranch ? 'Save Changes' : 'Deploy Branch & Manager'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}