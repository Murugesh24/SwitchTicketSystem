
import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';

interface AdminManagementProps {
  onUsersUpdated?: (users: UserAccount[]) => void;
}

const AdminManagement: React.FC<AdminManagementProps> = ({ onUsersUpdated }) => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const loadUsers = () => {
    const stored = localStorage.getItem('omni_admin_accounts');
    const parsed = stored ? JSON.parse(stored) : [];
    setUsers(parsed);
    if (onUsersUpdated) onUsersUpdated(parsed);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const newUser: UserAccount = {
      id: Math.random().toString(36).substr(2, 9),
      username: newUsername,
      name: newName,
      email: newEmail,
      password: newPassword,
      role: 'admin',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    const updatedUsers = [...users, newUser];
    localStorage.setItem('omni_admin_accounts', JSON.stringify(updatedUsers));
    loadUsers();
    setShowAddModal(false);
    setNewUsername('');
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const approveAdmin = (id: string) => {
    const updated = users.map(u => u.id === id ? { ...u, status: 'active' as const } : u);
    localStorage.setItem('omni_admin_accounts', JSON.stringify(updated));
    loadUsers();
  };

  const deleteAdmin = (id: string) => {
    if (users.filter(u => u.status === 'active').length <= 1) {
      alert("Cannot delete the last active admin account.");
      return;
    }
    const updated = users.filter(u => u.id !== id);
    localStorage.setItem('omni_admin_accounts', JSON.stringify(updated));
    loadUsers();
  };

  const pendingUsers = users.filter(u => u.status === 'pending');
  const activeUsers = users.filter(u => u.status === 'active');

  return (
    <div className="p-10 max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Staff Management</h1>
          <p className="text-slate-500 font-medium">Review registration requests and manage internal accounts.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center shadow-lg shadow-blue-500/20"
        >
          <i className="fas fa-user-plus mr-2"></i>
          Register New Admin
        </button>
      </div>

      {pendingUsers.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-black text-amber-600 uppercase tracking-widest">Pending Approvals</h2>
            <span className="bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full text-[10px] font-bold">
              {pendingUsers.length}
            </span>
          </div>
          <div className="bg-amber-50 rounded-3xl border border-amber-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <tbody className="divide-y divide-amber-100">
                {pendingUsers.map(u => (
                  <tr key={u.id} className="hover:bg-amber-100/30 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-amber-200 flex items-center justify-center font-black text-amber-700">
                          {u.name[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-slate-400 font-mono">
                      @{u.username}
                    </td>
                    <td className="px-8 py-5 text-right space-x-2">
                      <button 
                        onClick={() => approveAdmin(u.id)}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all"
                      >
                        Approve Access
                      </button>
                      <button 
                        onClick={() => deleteAdmin(u.id)}
                        className="px-4 py-2 bg-white text-red-600 border border-red-100 rounded-xl text-xs font-bold hover:bg-red-50 transition-all"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">Active Administrators</h2>
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <tr>
                <th className="px-8 py-4">Staff Member</th>
                <th className="px-8 py-4">Email</th>
                <th className="px-8 py-4">Username</th>
                <th className="px-8 py-4">Created On</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {activeUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-black text-slate-600">
                        {u.name[0]}
                      </div>
                      <span className="font-bold text-slate-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-500">{u.email}</td>
                  <td className="px-8 py-5 text-sm font-mono text-slate-500">@{u.username}</td>
                  <td className="px-8 py-5 text-sm text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => deleteAdmin(u.id)}
                      className="w-8 h-8 rounded-lg hover:bg-red-50 text-red-200 hover:text-red-500 transition-all"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <h2 className="text-2xl font-black text-slate-900 mb-6">Staff Registration</h2>
            <form onSubmit={handleAddAdmin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input 
                  type="text" required
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  value={newName} onChange={e => setNewName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <input 
                  type="email" required
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  value={newEmail} onChange={e => setNewEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                <input 
                  type="text" required
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                  value={newUsername} onChange={e => setNewUsername(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                <input 
                  type="password" required
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newPassword} onChange={e => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Re-enter Password</label>
                <input 
                  type="password" required
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                />
              </div>

              {error && (
                <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-2 rounded-xl">
                  {error}
                </p>
              )}

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;
