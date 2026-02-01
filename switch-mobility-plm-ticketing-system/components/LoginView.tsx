
import React, { useState } from 'react';
import { UserAccount } from '../types';

interface LoginViewProps {
  onLogin: (user: UserAccount) => void;
  onBack: () => void;
}

const LogoIcon = () => (
  <svg viewBox="0 0 100 100" className="w-8 h-8 fill-current">
    <path d="M35 15 L20 85 H30 L45 15 Z" fill="#00c08b" />
    <path d="M65 15 L50 85 H60 L75 15 Z" fill="#00c08b" />
  </svg>
);

const LoginView: React.FC<LoginViewProps> = ({ onLogin, onBack }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getStoredUsers = (): UserAccount[] => {
    const stored = localStorage.getItem('omni_admin_accounts');
    return stored ? JSON.parse(stored) : [];
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getStoredUsers();
    
    // Default fallback admin accounts if none exist
    if (users.length === 0) {
      if (username === 'admin' && password === '1234') {
        const defaultAdmin: UserAccount = {
          id: 'default-002',
          username: 'admin',
          password: '1234',
          email: 'admin@admin.com',
          role: 'admin',
          name: 'Admin',
          status: 'active',
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('omni_admin_accounts', JSON.stringify([defaultAdmin]));
        onLogin(defaultAdmin);
        return;
      }
      
      if (username === 'murugesh.mt' && password === '12345678') {
        const defaultAdmin: UserAccount = {
          id: 'default-001',
          username: 'murugesh.mt',
          password: '12345678',
          email: 'murugesh.mt@switchmobilityev.com',
          role: 'admin',
          name: 'Murugesh M T',
          status: 'active',
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('omni_admin_accounts', JSON.stringify([defaultAdmin]));
        onLogin(defaultAdmin);
        return;
      }
    }

    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      if (user.status === 'pending') {
        setError('Your account is pending approval by an existing PLM administrator.');
      } else {
        onLogin(user);
      }
    } else {
      setError('Invalid credentials. Access Denied.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getStoredUsers();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (users.some(u => u.username === username)) {
      setError('Username already exists.');
      return;
    }

    const isFirstUser = users.length === 0;
    const newUser: UserAccount = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      password,
      email,
      name,
      role: 'admin',
      status: isFirstUser ? 'active' : 'pending',
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem('omni_admin_accounts', JSON.stringify(updatedUsers));

    if (isFirstUser) {
      onLogin(newUser);
    } else {
      setSuccess('Registration request sent. A PLM administrator must approve your account.');
      setIsRegistering(false);
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      setEmail('');
      setName('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-6 animate-in fade-in duration-500">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-10 space-y-8 border border-slate-800">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/10 border border-emerald-100">
               <LogoIcon />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {isRegistering ? 'PLM Registration' : 'PLM Admin Portal'}
            </h1>
            <p className="text-slate-500 font-medium">
              {isRegistering ? 'Request Administrative Access' : 'Internal Mobility Access Only'}
            </p>
          </div>

          {success && (
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl border border-emerald-100 text-sm font-bold text-center">
              {success}
            </div>
          )}

          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            {isRegistering && (
              <>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <i className="fas fa-id-card absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input 
                      type="text" required
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none"
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative">
                    <i className="fas fa-envelope absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input 
                      type="email" required
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none"
                      placeholder="jane.doe@switchmobility.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
              <div className="relative">
                <i className="fas fa-user absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input 
                  type="text" required
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none"
                  placeholder="admin_id"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Password</label>
              <div className="relative">
                <i className="fas fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
                <input 
                  type="password" required
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {isRegistering && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Re-enter Password</label>
                <div className="relative">
                  <i className="fas fa-lock-open absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
                  <input 
                    type="password" required
                    className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white transition-all outline-none"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            )}

            {error && (
              <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-xl border border-red-100 animate-shake">
                {error}
              </p>
            )}

            <button 
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98]"
            >
              {isRegistering ? 'Submit Request' : 'Authorize PLM Access'}
            </button>
          </form>

          <div className="flex flex-col items-center space-y-4 pt-4">
            <button 
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
                setSuccess('');
                setConfirmPassword('');
              }}
              className="text-emerald-600 hover:text-emerald-700 font-bold text-sm"
            >
              {isRegistering ? 'Already have an account? Login' : 'Need PLM access? Register here'}
            </button>
            <button 
              onClick={onBack}
              className="text-slate-400 hover:text-slate-600 font-bold text-xs flex items-center group transition-colors"
            >
              <i className="fas fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i>
              Return to Public Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
