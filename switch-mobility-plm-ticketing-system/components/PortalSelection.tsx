
import React from 'react';

const LogoIcon = ({ color = "#00c08b" }: { color?: string }) => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 fill-current">
    <path d="M35 15 L20 85 H30 L45 15 Z" fill={color} />
    <path d="M65 15 L50 85 H60 L75 15 Z" fill={color} />
  </svg>
);

interface PortalSelectionProps {
  onSelectUser: () => void;
  onSelectAdmin: () => void;
}

const PortalSelection: React.FC<PortalSelectionProps> = ({ onSelectUser, onSelectAdmin }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 animate-in zoom-in-95 duration-700">
        
        {/* User Card */}
        <button 
          onClick={onSelectUser}
          className="group relative bg-white rounded-[3rem] p-12 text-left border border-slate-100 shadow-2xl hover:shadow-emerald-500/10 transition-all hover:scale-[1.02] flex flex-col justify-between"
        >
          <div className="space-y-6">
            <div className="w-20 h-20 bg-emerald-50 border border-emerald-100 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl shadow-emerald-500/5 group-hover:rotate-6 transition-transform">
              <LogoIcon />
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Support<br/><span className="text-emerald-500">Portal</span></h2>
              <p className="text-slate-500 text-lg font-medium leading-relaxed">
                Submit a PLM help request. Authorized for all Switch Mobility personnel.
              </p>
            </div>
          </div>
          <div className="mt-12 flex items-center text-emerald-600 font-black uppercase tracking-widest text-sm">
            <span>User Login</span>
            <i className="fas fa-chevron-right ml-3 group-hover:translate-x-2 transition-transform"></i>
          </div>
        </button>

        {/* Admin Card */}
        <button 
          onClick={onSelectAdmin}
          className="group relative bg-slate-900 rounded-[3rem] p-12 text-left shadow-2xl hover:shadow-slate-900/40 transition-all hover:scale-[1.02] flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <LogoIcon color="white" />
          </div>
          <div className="space-y-6 relative z-10">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-slate-900 text-3xl shadow-xl shadow-white/10 group-hover:rotate-6 transition-transform">
              <LogoIcon />
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl font-black text-white tracking-tight leading-none">Admin<br/><span className="text-emerald-400">Hub</span></h2>
              <p className="text-slate-400 text-lg font-medium leading-relaxed">
                Internal system management, ticket triage, and PLM mobility reporting.
              </p>
            </div>
          </div>
          <div className="mt-12 flex items-center text-white font-black uppercase tracking-widest text-sm relative z-10">
            <span>Admin Login</span>
            <i className="fas fa-chevron-right ml-3 group-hover:translate-x-2 transition-transform"></i>
          </div>
        </button>

      </div>
    </div>
  );
};

export default PortalSelection;
