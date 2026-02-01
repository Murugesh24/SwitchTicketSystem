
import React, { useState } from 'react';
import { Ticket, TicketStatus, Comment, UserAccount } from '../types';
import { COLORS } from '../constants';
import { suggestResponse } from '../services/geminiService';

interface TicketDetailProps {
  ticket: Ticket;
  onBack: () => void;
  onUpdateStatus: (id: string, status: TicketStatus) => void;
  onUpdateCategory: (id: string, category: string) => void;
  onUpdateSubCategory: (id: string, subCategory: string) => void;
  onAddComment: (id: string, text: string) => void;
  onAssignTicket: (id: string, assignee: string) => void;
  admins: UserAccount[];
  categories: string[];
  subCategories: Record<string, string[]>;
}

const TicketDetail: React.FC<TicketDetailProps> = ({ 
  ticket, 
  onBack, 
  onUpdateStatus, 
  onUpdateCategory,
  onUpdateSubCategory,
  onAddComment, 
  onAssignTicket,
  admins,
  categories,
  subCategories
}) => {
  const [commentText, setCommentText] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isImageZoomed, setIsImageZoomed] = useState(false);

  const handleSuggestResponse = async () => {
    setIsSuggesting(true);
    const suggestion = await suggestResponse(ticket);
    setCommentText(suggestion);
    setIsSuggesting(false);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(ticket.id, commentText);
    setCommentText('');
  };

  const activeAdmins = admins.filter(a => a.status === 'active');

  return (
    <div className="flex h-full bg-slate-50 animate-in fade-in duration-300 overflow-hidden relative">
      <div className="flex-1 flex flex-col h-full bg-white overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center sticky top-0 bg-white/80 backdrop-blur-md z-20">
          <button onClick={onBack} className="mr-4 w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors">
            <i className="fas fa-arrow-left text-slate-500"></i>
          </button>
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-1">
               <span className="font-mono text-sm font-bold text-blue-600">{ticket.id}</span>
               <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border tracking-widest ${COLORS.status[ticket.status]}`}>
                 {ticket.status.replace('_', ' ')}
               </span>
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">•</span>
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{ticket.category}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{ticket.title}</h1>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1 ml-1">Type of Issue</span>
              <select 
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold bg-slate-50 text-slate-700"
                value={ticket.category}
                onChange={(e) => onUpdateCategory(ticket.id, e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1 ml-1">Current Status</span>
              <select 
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold bg-slate-50 text-slate-700"
                value={ticket.status}
                onChange={(e) => onUpdateStatus(ticket.id, e.target.value as TicketStatus)}
              >
                {Object.values(TicketStatus).map(s => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 max-w-4xl mx-auto w-full space-y-10">
          {/* Main Content */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                  {ticket.requester[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{ticket.requester}</p>
                  <p className="text-xs text-slate-500">{new Date(ticket.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-slate-800 leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </div>

              {ticket.image && (
                <div className="relative group">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Attached Visual Evidence</p>
                  <div 
                    onClick={() => setIsImageZoomed(true)}
                    className="w-full max-h-[400px] rounded-2xl overflow-hidden border border-slate-200 cursor-zoom-in group shadow-lg"
                  >
                    <img src={ticket.image} alt="Ticket evidence" className="w-full h-full object-contain bg-slate-100 group-hover:scale-[1.02] transition-transform duration-500" />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Activity Feed */}
          <section className="space-y-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
              <i className="fas fa-comments mr-2 text-blue-500"></i>
              Activity Feed
            </h3>
            
            <div className="space-y-6">
              {ticket.comments.map((comment) => (
                <div key={comment.id} className="flex space-x-4 animate-in slide-in-from-left-4 duration-300">
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${comment.isAI ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {comment.isAI ? 'AI' : comment.author[0]}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{comment.author}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">{new Date(comment.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className={`p-4 rounded-2xl text-sm ${comment.isAI ? 'bg-purple-50 text-purple-900 border border-purple-100' : 'bg-white border border-slate-200 shadow-sm'}`}>
                      {comment.text}
                    </div>
                  </div>
                </div>
              ))}
              {ticket.comments.length === 0 && (
                <p className="text-center text-slate-400 py-4 text-sm italic">No activity yet. Start the conversation below.</p>
              )}
            </div>

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="mt-8 relative">
              <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-lg focus-within:border-blue-500 transition-all p-2">
                <textarea 
                  className="w-full p-4 text-sm outline-none bg-transparent resize-none min-h-[100px]"
                  placeholder="Type a message or use AI to suggest a reply..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <div className="flex items-center justify-between p-2 border-t border-slate-100">
                   <button 
                    type="button"
                    onClick={handleSuggestResponse}
                    disabled={isSuggesting}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl text-purple-600 bg-purple-50 hover:bg-purple-100 transition-all text-sm font-bold disabled:opacity-50"
                  >
                    <i className={`fas fa-magic ${isSuggesting ? 'animate-pulse' : ''}`}></i>
                    <span>AI Suggest Response</span>
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                  >
                    Send Message
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Right Sidebar - Ticket Info */}
      <div className="w-80 border-l border-slate-100 bg-white p-8 hidden xl:block shrink-0 overflow-y-auto">
        <h3 className="font-bold text-slate-900 mb-6 uppercase tracking-wider text-xs">Triage & Ownership</h3>
        <div className="space-y-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Priority Level</p>
            <div className={`flex items-center space-x-2 font-bold ${COLORS.priority[ticket.priority]}`}>
               <i className="fas fa-circle text-[8px]"></i>
               <span>{ticket.priority}</span>
            </div>
          </div>
          
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type of Issue</p>
            <div className="relative">
              <select 
                className="w-full px-4 py-3 bg-slate-50 border-2 border-transparent rounded-xl focus:border-emerald-500 focus:bg-white outline-none text-sm font-bold text-slate-700 transition-all appearance-none cursor-pointer"
                value={ticket.category}
                onChange={(e) => onUpdateCategory(ticket.id, e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <i className="fas fa-tags absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs"></i>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sub Type</p>
            <div className="relative">
              <select 
                className="w-full px-4 py-3 bg-slate-50 border-2 border-transparent rounded-xl focus:border-emerald-500 focus:bg-white outline-none text-sm font-bold text-slate-700 transition-all appearance-none cursor-pointer"
                value={ticket.subCategory || ''}
                onChange={(e) => onUpdateSubCategory(ticket.id, e.target.value)}
              >
                <option value="">-- No Subtype --</option>
                {(subCategories[ticket.category] || []).map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
              <i className="fas fa-sitemap absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs"></i>
            </div>
          </div>
          
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assign Staff</p>
            <div className="relative">
              <select 
                className="w-full px-4 py-3 bg-slate-50 border-2 border-transparent rounded-xl focus:border-blue-500 focus:bg-white outline-none text-sm font-bold text-slate-700 transition-all appearance-none"
                value={ticket.assignee || 'Unassigned'}
                onChange={(e) => onAssignTicket(ticket.id, e.target.value)}
              >
                <option value="Unassigned">-- Select Member --</option>
                {activeAdmins.map(admin => (
                  <option key={admin.id} value={admin.name}>{admin.name}</option>
                ))}
              </select>
              <i className="fas fa-user-plus absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs"></i>
            </div>
            
            <div className="flex items-center space-x-3 mt-4 p-3 bg-blue-50/50 rounded-2xl border border-blue-100/50">
               <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xs border border-blue-100 shadow-sm">
                 <i className="fas fa-user-check text-blue-500"></i>
               </div>
               <div>
                 <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Handled By</p>
                 <span className="text-sm font-bold text-slate-700">{ticket.assignee || 'Unassigned'}</span>
               </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Actions</p>
            <div className="grid grid-cols-2 gap-3">
              <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all flex flex-col items-center justify-center space-y-2 group">
                <i className="fas fa-print text-slate-400 group-hover:text-blue-500"></i>
                <span className="text-[10px] font-bold text-slate-600">Print</span>
              </button>
              <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all flex flex-col items-center justify-center space-y-2 group">
                <i className="fas fa-share-alt text-slate-400 group-hover:text-blue-500"></i>
                <span className="text-[10px] font-bold text-slate-600">Share</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Image Modal Zoom */}
      {isImageZoomed && ticket.image && (
        <div 
          onClick={() => setIsImageZoomed(false)}
          className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-8 animate-in fade-in duration-300"
        >
          <button className="absolute top-8 right-8 text-white text-3xl hover:scale-110 transition-transform">
            <i className="fas fa-times"></i>
          </button>
          <img src={ticket.image} alt="Zoomed evidence" className="max-w-full max-h-full rounded-2xl shadow-2xl animate-in zoom-in-95 duration-500" />
        </div>
      )}
    </div>
  );
};

export default TicketDetail;
