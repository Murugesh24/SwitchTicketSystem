
import React from 'react';
import { ViewType, AppRole } from '../types';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  role: AppRole;
}

const LogoIcon = () => (
  <svg viewBox="0 0 100 100" className="w-6 h-6 fill-current">
    <path d="M35 15 L20 85 H30 L45 15 Z" fill="#00c08b" />
    <path d="M65 15 L50 85 H60 L75 15 Z" fill="#00c08b" />
  </svg>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, role }) => {
  const adminItems = [
    { id: 'dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
    { id: 'tickets', icon: 'fa-ticket-alt', label: 'Manage Tickets' },
    { id: 'issue-types', icon: 'fa-tags', label: 'Issue Categories' },
    { id: 'users', icon: 'fa-users-cog', label: 'Staff Management' },
    { id: 'reports', icon: 'fa-file-invoice', label: 'Reports' },
    { id: 'settings', icon: 'fa-cog', label: 'Settings' },
  ];

  const userItems = [
    { id: 'create', icon: 'fa-plus-circle', label: 'New Request' },
    { id: 'tickets', icon: 'fa-list-ul', label: 'My Requests' },
  ];

  const menuItems = role === 'admin' ? adminItems : userItems;

  return (
    <div className="w-72 bg-slate-900 text-slate-300 flex flex-col h-full shrink-0">
      <div className="p-6 flex items-start space-x-3">
        <div className="bg-white p-1.5 rounded-lg flex items-center justify-center shrink-0">
          <LogoIcon />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-black text-white leading-tight tracking-tight uppercase">Switch Mobility</span>
          <span className="text-[10px] font-bold text-emerald-400 tracking-[0.1em] uppercase">PLM Ticketing</span>
        </div>
      </div>

      <nav className="flex-1 px-4 mt-4 space-y-1">
        <div className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {role === 'admin' ? 'Administration' : 'Self Service'}
        </div>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as ViewType)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === item.id 
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' 
              : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <i className={`fas ${item.icon} text-lg w-6`}></i>
            <span className="font-medium text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center space-x-3 p-3 rounded-xl bg-slate-800/50">
          <div className="w-10 h-10 rounded-full border-2 border-slate-700 bg-slate-700 flex items-center justify-center text-white">
            <i className={`fas ${role === 'admin' ? 'fa-user-shield' : 'fa-user'}`}></i>
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate">
              {role === 'admin' ? 'Authorized Staff' : 'Public User'}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {role === 'admin' ? 'PLM Level Access' : 'External Access'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
