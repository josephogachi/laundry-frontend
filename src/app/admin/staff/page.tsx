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

// --- Uniform Line-Icon Set (Matching Admin UI) ---
const Icon = {
  Users: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  UserPlus: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M20 8v6M23 11h-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Mail: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Phone: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  MapPin: (p: { className?: string }) => (
    <svg className={p.className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="3" />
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
  const [role, setRole] = useState('frontdesk');

  const [submitting, setSubmitting] = useState(false);

  // Notification Toast State
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    const userData = localStorage.getItem('admin_user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setCurrentUserRole(parsed.role);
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
      setNotification({ type: 'error', message: 'Could not load staff data.' });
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
    setModalOpen(true);
  };

  const openEditModal = (user: StaffUser) => {
    setEditingStaff(user);
    setName(user.name); setEmail(user.email); setPhone(user.phone || ''); 
    setPassword('');
    setBranchId(user.branch_id?.toString() || '');
    setRole(user.role);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload: any = { name, email, phone, role };
      if (password) payload.password = password;
      
      if (currentUserRole === 'super_admin' && !editingStaff) {
        payload.branch_id = branchId;
      }

      if (editingStaff) {
        await api.put(`/admin/staff/${editingStaff.id}`, payload);
        setNotification({ type: 'success', message: 'Staff profile updated successfully.' });
      } else {
        await api.post('/admin/staff', payload);
        setNotification({ type: 'success', message: 'Team member added successfully.' });
      }
      
      fetchStaff();
      setModalOpen(false);
    } catch (err: any) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to save staff member.' });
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
      setNotification({ type: 'success', message: 'Staff member removed successfully.' });
      fetchStaff();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.response?.data?.message || 'Failed to remove staff.' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center p-8 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <Icon.Spinner className="w-5 h-5 text-slate-400" />
          <span className="font-medium text-sm">Loading staff members…</span>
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
            <Icon.Users className="w-5 h-5 text-slate-500" />
            Team Management
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
            {currentUserRole === 'super_admin' ? 'Monitor all personnel across all branches.' : 'Manage staff accounts for your store.'}
          </p>
        </div>
        <button 
          onClick={openCreateModal} 
          className="bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-sm text-sm transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
        >
          <Icon.UserPlus className="w-4 h-4" />
          Add Staff Member
        </button>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {staff.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-800 rounded-md p-12 text-center border border-slate-200 dark:border-slate-700">
            <Icon.Users className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No team members found.</p>
          </div>
        ) : (
          staff.map(user => (
            <div key={user.id} className="bg-white dark:bg-slate-800 rounded-md p-5 border border-slate-200 dark:border-slate-700 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-sm bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-semibold text-sm">
                      {user.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">{user.name}</h3>
                      <div className="mt-1">
                        {user.role === 'super_admin' ? (
                          <span className="bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider">System Controller</span>
                        ) : user.role === 'admin' ? (
                          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider">Store Manager</span>
                        ) : user.role === 'frontdesk' ? (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider">Frontdesk</span>
                        ) : (
                          <span className="bg-slate-50 text-slate-700 border border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider">Staff</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 py-3 border-t border-slate-100 dark:border-slate-700/60">
                  <p className="flex items-center gap-2 truncate">
                    <Icon.Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{user.email}</span>
                  </p>
                  {user.phone && (
                    <p className="flex items-center gap-2 tabular-nums">
                      <Icon.Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      {user.phone}
                    </p>
                  )}
                  {user.branch && (
                    <p className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-medium pt-1">
                      <Icon.MapPin className="w-3.5 h-3.5 shrink-0" />
                      {user.branch.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex gap-2">
                <button onClick={() => openEditModal(user)} className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium py-1.5 rounded-sm transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                  <Icon.Edit className="w-3.5 h-3.5" /> Edit
                </button>
                {user.role !== 'super_admin' && (
                  <button onClick={() => handleDelete(user)} className="bg-white border border-red-200 text-red-600 hover:bg-red-50 dark:bg-slate-800 dark:border-red-500/30 dark:text-red-400 text-xs font-semibold py-1.5 px-3 rounded-sm transition-colors flex items-center gap-1.5" title="Remove Account">
                    <Icon.Trash className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-md max-w-md w-full p-5 sm:p-6 shadow-xl border border-slate-200 dark:border-slate-700">
            
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">{editingStaff ? 'Edit Staff Profile' : 'Add Staff Member'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1">
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} className={inputClass} placeholder="e.g. Jane Doe" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className={inputClass} placeholder="email@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
                  <input type="text" required value={phone} onChange={e => setPhone(e.target.value)} className={inputClass} placeholder="07..." />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System Role</label>
                  <select required value={role} onChange={e => setRole(e.target.value)} className={inputClass}>
                    {currentUserRole === 'super_admin' && <option value="admin">Store Manager</option>}
                    <option value="frontdesk">Frontdesk Receptionist</option>
                    <option value="staff">Operator / Rider (Staff)</option>
                  </select>
                </div>

                {currentUserRole === 'super_admin' && !editingStaff && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Assign Branch</label>
                    <select required value={branchId} onChange={e => setBranchId(e.target.value)} className={inputClass}>
                      <option value="">Select branch...</option>
                      {branches.map(b => (
                        <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  {editingStaff ? 'Reset Password (Optional)' : 'Initial Password'}
                </label>
                <input 
                  type="password" 
                  required={!editingStaff} 
                  minLength={6} 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  placeholder={editingStaff ? "Leave blank to keep current" : "Min 6 characters"} 
                  className={inputClass} 
                />
              </div>

              <div className="pt-2 flex gap-3 border-t border-slate-100 dark:border-slate-700">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-sm text-sm hover:bg-slate-50 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-medium py-2.5 rounded-sm text-sm transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {submitting && <Icon.Spinner className="w-4 h-4" />}
                  {editingStaff ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}