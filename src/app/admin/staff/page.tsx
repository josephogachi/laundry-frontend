'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface Branch {
  id: number;
  name: string;
  code: string;
}

interface StaffUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  branch_id?: number;
  branch?: Branch;
  created_at: string;
}

export default function StaffManagementPage() {
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState<string>('staff');
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffUser | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [branchId, setBranchId] = useState('');
  const [role, setRole] = useState('frontdesk'); // Added role state

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // 1. Get current user's role to adjust UI
    const userData = localStorage.getItem('admin_user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setCurrentUserRole(parsed.role);
        // If super admin, fetch branches so they can assign staff to specific branches
        if (parsed.role === 'super_admin') {
          fetchBranches();
        }
      } catch (e) {
        console.error('Failed to parse user role');
      }
    }
    
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await api.get('/admin/staff');
      setStaff(response.data);
    } catch (err) {
      setError('Could not load staff data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await api.get('/admin/branches');
      setBranches(response.data);
    } catch (err) {
      console.error('Could not load branches');
    }
  };

  const openCreateModal = () => {
    setEditingStaff(null);
    setName(''); setEmail(''); setPhone(''); setPassword(''); setBranchId(''); setRole('frontdesk');
    setError(''); setSuccessMsg('');
    setModalOpen(true);
  };

  const openEditModal = (user: StaffUser) => {
    setEditingStaff(user);
    setName(user.name); setEmail(user.email); setPhone(user.phone || ''); 
    setPassword(''); // Keep blank unless resetting
    setBranchId(user.branch_id?.toString() || '');
    setRole(user.role);
    setError(''); setSuccessMsg('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError(''); setSuccessMsg('');

    try {
      const payload: any = { name, email, phone, role };
      if (password) payload.password = password;
      if (currentUserRole === 'super_admin' && !editingStaff) {
        payload.branch_id = branchId;
      }

      if (editingStaff) {
        await api.put(`/admin/staff/${editingStaff.id}`, payload);
        setSuccessMsg('Staff updated successfully!');
      } else {
        await api.post('/admin/staff', payload);
        setSuccessMsg('Team member added successfully!');
      }
      
      fetchStaff();
      setTimeout(() => setModalOpen(false), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save staff member.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (user: StaffUser) => {
    if (user.role === 'super_admin') {
      alert("System Controllers cannot be deleted.");
      return;
    }
    if (!confirm(`Are you sure you want to remove ${user.name} from the system?`)) return;
    
    try {
      await api.delete(`/admin/staff/${user.id}`);
      fetchStaff();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove staff.');
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-transparent"></div></div>;

  return (
    <div className="w-full flex flex-col gap-8 pb-10">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Team Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {currentUserRole === 'super_admin' ? 'Monitor all personnel across all branches.' : 'Manage staff accounts for your store.'}
          </p>
        </div>
        <button onClick={openCreateModal} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md text-sm flex items-center gap-2">
          <span>+ Add Staff Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {staff.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700">
            <p className="text-slate-400 text-sm">No team members found.</p>
          </div>
        ) : (
          staff.map(user => (
            <div key={user.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col relative overflow-hidden group">
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center text-slate-600 dark:text-slate-300 font-black text-lg shadow-inner">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">{user.name}</h3>
                    <div className="mt-1">
                      {user.role === 'super_admin' ? (
                        <span className="bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest">System Controller</span>
                      ) : user.role === 'admin' ? (
                        <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest">Store Manager</span>
                      ) : user.role === 'frontdesk' ? (
                        <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest">Frontdesk</span>
                      ) : (
                        <span className="bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest">Staff</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-4 border-t border-slate-100 dark:border-slate-700">
                <p className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  {user.email}
                </p>
                {user.phone && (
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                    {user.phone}
                  </p>
                )}
                {user.branch && (
                  <p className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold mt-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                    {user.branch.name}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-auto pt-4 flex gap-2">
                <button onClick={() => openEditModal(user)} className="flex-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-700/50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold py-2 rounded-lg transition-colors">
                  Edit Profile
                </button>
                {user.role !== 'super_admin' && (
                  <button onClick={() => handleDelete(user)} className="bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 text-xs font-bold py-2 px-3 rounded-lg transition-colors" title="Remove Account">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-200 dark:border-slate-700">
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">{editingStaff ? 'Edit Staff Profile' : 'Add Staff Member'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

            {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-bold mb-4">{error}</div>}
            {successMsg && <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl text-sm font-bold mb-4">{successMsg}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phone Number</label>
                  <input type="text" required value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">System Role</label>
                  <select required value={role} onChange={e => setRole(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                    {currentUserRole === 'super_admin' && <option value="admin">Store Manager</option>}
                    <option value="frontdesk">Frontdesk Receptionist</option>
                    <option value="staff">Operator / Rider (Staff)</option>
                  </select>
                </div>
                
                {/* ONLY Super Admins see this branch selector during creation */}
                {currentUserRole === 'super_admin' && !editingStaff ? (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Assign to Branch</label>
                    <select required value={branchId} onChange={e => setBranchId(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">Select a branch...</option>
                      {branches.map(b => (
                        <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      {editingStaff ? 'Reset Password' : 'Initial Password'}
                    </label>
                    <input type="password" required={!editingStaff} minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder={editingStaff ? "Optional..." : "Min 6 chars"} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                )}
              </div>
              
              {/* If super admin creating a new user, they need both Branch and Password, rendering password here: */}
              {currentUserRole === 'super_admin' && !editingStaff && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Initial Password
                  </label>
                  <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 chars" className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-3 rounded-xl font-bold text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-[#1a1c4b] hover:bg-indigo-900 text-white font-black px-6 py-3 rounded-xl transition-all shadow-md text-sm tracking-wide disabled:bg-slate-300">
                  {submitting ? 'Saving...' : editingStaff ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}