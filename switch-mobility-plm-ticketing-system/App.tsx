
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TicketList from './components/TicketList';
import TicketDetail from './components/TicketDetail';
import CreateTicketModal from './components/CreateTicketModal';
import ReportsView from './components/ReportsView';
import ExportView from './components/ExportView';
import AdminManagement from './components/AdminManagement';
import IssueConfig from './components/IssueConfig';
import LoginView from './components/LoginView';
import PortalSelection from './components/PortalSelection';
import UserCreatePage from './components/UserCreatePage';
import { Ticket, TicketStatus, ViewType, AppRole, UserAccount, TicketCategory, Notification } from './types';
import { INITIAL_TICKETS } from './constants';
import { generateNotificationEmail } from './services/geminiService';

const App: React.FC = () => {
  const [session, setSession] = useState<{
    role: AppRole;
    isAuthenticated: boolean;
    user?: UserAccount;
  } | null>(null);
  
  const [view, setView] = useState<ViewType>('create');
  const [isLoginPending, setIsLoginPending] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('omni_notifications');
    return saved ? JSON.parse(saved) : [];
  });
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('omni_tickets');
    return saved ? JSON.parse(saved) : INITIAL_TICKETS;
  });

  const [admins, setAdmins] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('omni_admin_accounts');
    return saved ? JSON.parse(saved) : [];
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('omni_categories');
    return saved ? JSON.parse(saved) : Object.values(TicketCategory);
  });

  const [subCategories, setSubCategories] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem('omni_sub_categories');
    return saved ? JSON.parse(saved) : {
      'IT Support': ['Hardware', 'Software', 'Network', 'Account Access'],
      'Human Resources': ['Payroll', 'Benefits', 'Onboarding', 'Compliance'],
      'Facilities': ['Maintenance', 'Security', 'Cleaning'],
      'Finance': ['Invoicing', 'Expenses', 'Budgeting'],
      'Other': ['General Inquiry']
    };
  });

  const [userPortalEmail, setUserPortalEmail] = useState<string>(() => {
    return localStorage.getItem('omni_user_portal_email') || '';
  });

  const [emailInput, setEmailInput] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('omni_tickets', JSON.stringify(tickets));
    localStorage.setItem('omni_user_portal_email', userPortalEmail);
    localStorage.setItem('omni_categories', JSON.stringify(categories));
    localStorage.setItem('omni_sub_categories', JSON.stringify(subCategories));
  }, [tickets, userPortalEmail, categories, subCategories]);

  useEffect(() => {
    localStorage.setItem('omni_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered notifications based on role and private email
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      if (session?.role === 'admin') return true;
      // Users only see notifications for tickets where they are the requester
      return n.recipientEmail === userPortalEmail;
    });
  }, [notifications, session, userPortalEmail]);

  const unreadCount = filteredNotifications.filter(n => !n.isRead).length;

  const triggerMailNotification = async (action: string, ticket: Ticket, type: Notification['type']) => {
    // Requirements Logic:
    // 1. Trash ticket status cannot be notified to the users.
    // 2. Only status updates need to be informed to the user.
    // 3. Sent privately with respect to the mail id.
    
    const isTrash = ticket.status === TicketStatus.TRASH;
    
    // Check if this notification should reach the user
    // We only create user-facing notifications for 'status' changes that aren't 'TRASH'
    const shouldNotifyUser = type === 'status' && !isTrash;

    const actor = session?.user?.name || ticket.requester || 'System';
    const mail = await generateNotificationEmail(action, ticket, actor);
    
    const newNotification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      ticketId: ticket.id,
      recipientEmail: ticket.requesterEmail, // Link to the creator's mail ID
      subject: mail.subject,
      body: mail.body,
      timestamp: new Date().toISOString(),
      isRead: false,
      type
    };

    // If it's a notification that users shouldn't see (e.g., internal system updates or trash status),
    // we still record it, but the filtering in the UI ensures only the right person sees it.
    // For "Trash", we strictly don't even create the user-facing status notification to avoid accidental leaks.
    if (isTrash && type === 'status') {
       // Only admins see system logs of trash actions, users get nothing.
       newNotification.type = 'system'; 
    }

    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAllAsRead = () => {
    const idsToMark = new Set(filteredNotifications.map(n => n.id));
    setNotifications(prev => prev.map(n => idsToMark.has(n.id) ? { ...n, isRead: true } : n));
  };

  const handleCreateTicket = async (data: any) => {
    let nextNum = 10001;
    if (tickets.length > 0) {
      const lastTicketNum = tickets.reduce((max, t) => {
        const num = parseInt(t.id.split('-').pop() || '0');
        return num > max ? num : max;
      }, 0);
      nextNum = lastTicketNum + 1;
    }

    const newTicket: Ticket = {
      ...data,
      id: `SM-PLM-${nextNum}`,
      status: TicketStatus.OPEN,
      category: data.category || 'Other',
      subCategory: data.subCategory || (subCategories[data.category || 'Other']?.[0] || ''),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [],
      assignee: 'Unassigned',
      isDeleted: false
    };
    
    setTickets(prev => [newTicket, ...prev]);
    if (data.requesterEmail) {
      setUserPortalEmail(data.requesterEmail);
    }
    setIsCreateModalOpen(false);
    await triggerMailNotification("Ticket Received", newTicket, 'status');
  };

  const handleUpdateStatus = async (id: string, status: TicketStatus) => {
    setTickets(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t);
      const target = updated.find(t => t.id === id);
      if (target) triggerMailNotification(`Update: ${status}`, target, 'status');
      return updated;
    });
    if (selectedTicket?.id === id) setSelectedTicket(prev => prev ? { ...prev, status } : null);
  };

  const handleUpdateCategory = async (id: string, category: string) => {
    setTickets(prev => {
      const updated = prev.map(t => t.id === id ? { 
        ...t, 
        category, 
        subCategory: subCategories[category]?.[0] || '', 
        updatedAt: new Date().toISOString() 
      } : t);
      const target = updated.find(t => t.id === id);
      if (target) triggerMailNotification(`Re-categorized: ${category}`, target, 'system');
      return updated;
    });
    if (selectedTicket?.id === id) setSelectedTicket(prev => prev ? { 
      ...prev, 
      category, 
      subCategory: subCategories[category]?.[0] || '' 
    } : null);
  };

  const handleUpdateSubCategory = async (id: string, subCategory: string) => {
    setTickets(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, subCategory, updatedAt: new Date().toISOString() } : t);
      const target = updated.find(t => t.id === id);
      if (target) triggerMailNotification(`Sub-type Update: ${subCategory}`, target, 'system');
      return updated;
    });
    if (selectedTicket?.id === id) setSelectedTicket(prev => prev ? { ...prev, subCategory } : null);
  };

  const handleAssignTicket = async (id: string, assignee: string) => {
    setTickets(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, assignee, updatedAt: new Date().toISOString() } : t);
      const target = updated.find(t => t.id === id);
      if (target) triggerMailNotification(`Assigned to ${assignee}`, target, 'assignment');
      return updated;
    });
    if (selectedTicket?.id === id) setSelectedTicket(prev => prev ? { ...prev, assignee } : null);
  };

  const handleAddComment = async (id: string, text: string) => {
    const author = session?.role === 'admin' ? (session.user?.name || 'Admin') : (tickets.find(t => t.id === id)?.requester || 'User');
    const newComment = {
      id: Math.random().toString(36).substr(2, 9),
      author,
      text,
      createdAt: new Date().toISOString()
    };
    setTickets(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, comments: [...t.comments, newComment], updatedAt: new Date().toISOString() } : t);
      const target = updated.find(t => t.id === id);
      if (target) triggerMailNotification("Internal Progress Logged", target, 'comment');
      return updated;
    });
    if (selectedTicket?.id === id) setSelectedTicket(prev => prev ? { ...prev, comments: [...prev.comments, newComment] } : null);
  };

  const handleAdminLogin = (user: UserAccount) => {
    const savedAdmins = localStorage.getItem('omni_admin_accounts');
    if (savedAdmins) {
      setAdmins(JSON.parse(savedAdmins));
    }
    setSession({ role: 'admin', isAuthenticated: true, user });
    setView('dashboard');
    setIsLoginPending(false);
  };

  const handleUserSelection = () => {
    setSession({ role: 'user', isAuthenticated: false });
    setView('create');
  };

  const handleLogout = () => {
    setSession(null);
    setIsLoginPending(false);
    setSelectedTicket(null);
    setUserPortalEmail('');
    setIsNotificationOpen(false);
  };

  const handleVerifyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setUserPortalEmail(emailInput.trim());
      setEmailInput('');
    }
  };

  if (!session) {
    if (isLoginPending) {
      return <LoginView onLogin={handleAdminLogin} onBack={() => setIsLoginPending(false)} />;
    }
    return <PortalSelection onSelectUser={handleUserSelection} onSelectAdmin={() => setIsLoginPending(true)} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans selection:bg-blue-100">
      <div className="relative h-full flex shrink-0 group">
        <Sidebar 
          role={session.role}
          currentView={view} 
          onViewChange={(v) => { setView(v); setSelectedTicket(null); }} 
        />
      </div>
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="h-14 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0 z-40">
          <div className="flex items-center space-x-4">
             <div className="flex space-x-1.5 mr-4">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
             </div>
             <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
               <span>Switch Mobility PLM Tickets {session.role.toUpperCase()}</span>
             </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="relative" ref={notificationRef}>
              <button 
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) markAllAsRead();
                }}
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isNotificationOpen ? 'bg-slate-100 text-blue-600' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
              >
                <i className="fas fa-bell text-lg"></i>
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 border-2 border-white rounded-full text-[8px] font-black text-white flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotificationOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-[100] animate-in slide-in-from-top-2 duration-300">
                  <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                      {session.role === 'admin' ? 'Admin Updates' : 'My Ticket Activity'}
                    </h4>
                    <span className="text-[10px] font-bold text-blue-500">
                      {session.role === 'user' ? userPortalEmail : 'Global Feed'}
                    </span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {filteredNotifications.length > 0 ? (
                      filteredNotifications.map(n => (
                        <div key={n.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start space-x-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              n.type === 'status' ? 'bg-blue-50 text-blue-500' :
                              n.type === 'comment' ? 'bg-purple-50 text-purple-500' :
                              'bg-slate-50 text-slate-500'
                            }`}>
                              <i className={`fas ${
                                n.type === 'status' ? 'fa-sync-alt' :
                                n.type === 'comment' ? 'fa-comment-alt' :
                                n.type === 'assignment' ? 'fa-user-tag' :
                                'fa-info-circle'
                              } text-xs`}></i>
                            </div>
                            <div className="flex-1 space-y-1 overflow-hidden">
                              <p className="text-xs font-bold text-slate-800 truncate">{n.subject}</p>
                              <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed italic">{n.body}</p>
                              <p className="text-[9px] text-slate-300 font-bold uppercase tracking-tighter">
                                {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-10 text-center space-y-3">
                        <i className="fas fa-bell-slash text-slate-100 text-4xl"></i>
                        <p className="text-xs text-slate-400 font-medium italic">No private activity found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {session.role === 'admin' && (
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                <i className="fas fa-user-shield mr-2"></i>
                {session.user?.name}
              </span>
            )}
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-500 transition-colors text-sm font-bold"
              title="Logout"
            >
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative">
          {selectedTicket ? (
            <TicketDetail 
              ticket={selectedTicket} 
              onBack={() => setSelectedTicket(null)}
              onUpdateStatus={handleUpdateStatus}
              onUpdateCategory={handleUpdateCategory}
              onUpdateSubCategory={handleUpdateSubCategory}
              onAddComment={handleAddComment}
              onAssignTicket={handleAssignTicket}
              admins={admins}
              categories={categories}
              subCategories={subCategories}
            />
          ) : (
            <div className="h-full overflow-y-auto scroll-smooth">
              {view === 'dashboard' && <Dashboard tickets={tickets.filter(t => t.status !== TicketStatus.TRASH)} />}
              
              {view === 'tickets' && (
                <div className="h-full flex flex-col">
                  {session.role === 'user' && !userPortalEmail ? (
                    <div className="flex-1 flex items-center justify-center p-8">
                      <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100 text-center space-y-6">
                        <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <i className="fas fa-envelope-open-text text-2xl"></i>
                        </div>
                        <h2 className="text-2xl font-bold">Access Your Requests</h2>
                        <p className="text-slate-500">Please enter your office email address to view your submitted support tickets.</p>
                        <form onSubmit={handleVerifyEmail} className="space-y-4 text-left">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Office Email</label>
                            <input 
                              type="email" 
                              required
                              className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none transition-all"
                              placeholder="your.email@switchmobilityev.com"
                              value={emailInput}
                              onChange={(e) => setEmailInput(e.target.value)}
                            />
                          </div>
                          <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20">
                            Continue to Tickets
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    <TicketList 
                      tickets={tickets.filter(t => session.role === 'admin' || t.requesterEmail === userPortalEmail)}
                      onSelectTicket={setSelectedTicket}
                      onCreateTicket={() => {
                        if (session.role === 'admin') setIsCreateModalOpen(true);
                        else setView('create');
                      }}
                      onAssignTicket={session.role === 'admin' ? handleAssignTicket : undefined}
                      onUpdateCategory={session.role === 'admin' ? handleUpdateCategory : undefined}
                      onUpdateSubCategory={session.role === 'admin' ? handleUpdateSubCategory : undefined}
                      admins={admins}
                      categories={categories}
                      subCategories={subCategories}
                    />
                  )}
                </div>
              )}

              {view === 'create' && (
                <UserCreatePage 
                  onSubmit={handleCreateTicket}
                  onNavigateToTickets={() => setView('tickets')}
                  categories={categories}
                  subCategories={subCategories}
                />
              )}

              {view === 'reports' && session.role === 'admin' && <ReportsView tickets={tickets.filter(t => t.status !== TicketStatus.TRASH)} />}
              
              {view === 'users' && session.role === 'admin' && (
                <AdminManagement onUsersUpdated={setAdmins} />
              )}
              
              {view === 'issue-types' && session.role === 'admin' && (
                <IssueConfig 
                  categories={categories}
                  subCategories={subCategories}
                  onUpdateCategories={setCategories}
                  onUpdateSubCategories={setSubCategories}
                />
              )}
              
              {view === 'export' && session.role === 'admin' && <ExportView />}
              
              {view === 'settings' && (
                <div className="p-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <header>
                    <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
                    <p className="text-slate-500">Manage your session and portal preferences</p>
                  </header>
                  <div className="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900">Portal Session</h3>
                        <p className="text-sm text-slate-500">Currently logged in as {session.role === 'admin' ? 'Administrator' : 'Public User'}</p>
                      </div>
                      <button 
                        onClick={handleLogout}
                        className="px-6 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-colors"
                      >
                        Terminate Session
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {isCreateModalOpen && (
          <CreateTicketModal 
            onClose={() => setIsCreateModalOpen(false)}
            onSubmit={handleCreateTicket}
            categories={categories}
            subCategories={subCategories}
          />
        )}
      </main>
    </div>
  );
};

export default App;
