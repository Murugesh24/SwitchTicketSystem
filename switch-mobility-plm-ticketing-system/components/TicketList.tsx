
import React, { useState, useMemo } from 'react';
import { Ticket, TicketStatus, TicketPriority, UserAccount } from '../types';
import { COLORS } from '../constants';

interface TicketListProps {
  tickets: Ticket[];
  onSelectTicket: (ticket: Ticket) => void;
  onCreateTicket: () => void;
  onAssignTicket?: (id: string, assignee: string) => void;
  onUpdateCategory?: (id: string, category: string) => void;
  onUpdateSubCategory?: (id: string, subCategory: string) => void;
  admins?: UserAccount[];
  categories?: string[];
  subCategories?: Record<string, string[]>;
}

const TicketList: React.FC<TicketListProps> = ({ 
  tickets, 
  onSelectTicket, 
  onCreateTicket,
  onAssignTicket,
  onUpdateCategory,
  onUpdateSubCategory,
  admins = [],
  categories = [],
  subCategories = {}
}) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterAssignee, setFilterAssignee] = useState<string>('ALL');

  const activeAdmins = useMemo(() => admins.filter(a => a.status === 'active'), [admins]);

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      const matchesSearch = 
        t.title.toLowerCase().includes(search.toLowerCase()) || 
        t.id.toLowerCase().includes(search.toLowerCase()) ||
        t.requesterEmail.toLowerCase().includes(search.toLowerCase()) ||
        (t.assignee && t.assignee.toLowerCase().includes(search.toLowerCase())) ||
        t.category.toLowerCase().includes(search.toLowerCase()) ||
        (t.subCategory && t.subCategory.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus;
      
      const matchesAssignee = 
        filterAssignee === 'ALL' || 
        (filterAssignee === 'UNASSIGNED' && (!t.assignee || t.assignee === 'Unassigned')) ||
        t.assignee === filterAssignee;

      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }, [tickets, search, filterStatus, filterAssignee]);

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden animate-in fade-in duration-300">
      <div className="p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center gap-4 bg-white sticky top-0 z-10 shrink-0">
        <div className="relative flex-1">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text" 
            placeholder="Search tickets..." 
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 text-sm transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-slate-50 rounded-2xl px-3 border border-transparent focus-within:border-blue-200">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2 whitespace-nowrap">Status:</span>
            <select 
              className="py-3 bg-transparent border-none text-sm focus:ring-0 outline-none cursor-pointer font-semibold text-slate-700"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value={TicketStatus.OPEN}>Open</option>
              <option value={TicketStatus.IN_PROGRESS}>In Progress</option>
              <option value={TicketStatus.RESOLVED}>Resolved</option>
              <option value={TicketStatus.CLOSED}>Closed</option>
              <option value={TicketStatus.TRASH}>Trash</option>
            </select>
          </div>

          <button 
            onClick={onCreateTicket}
            className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center shadow-lg shadow-blue-500/20 whitespace-nowrap"
          >
            <i className="fas fa-plus mr-2"></i>
            New Ticket
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 scroll-smooth">
        <table className="w-full border-separate border-spacing-y-3">
          <thead className="sticky top-0 bg-white z-10">
            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
              <th className="px-4 py-2">ID</th>
              <th className="px-4 py-2">Issue / Subject</th>
              <th className="px-4 py-2">Type / Sub-type</th>
              <th className="px-4 py-2">Requester</th>
              <th className="px-4 py-2">Assignee</th>
              <th className="px-4 py-2 text-center">Priority</th>
              <th className="px-4 py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredTickets.map((ticket) => (
              <tr 
                key={ticket.id} 
                className="group cursor-pointer bg-white hover:bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:shadow-sm"
                onClick={() => onSelectTicket(ticket)}
              >
                <td className="px-4 py-5 font-mono text-xs font-bold text-blue-600">
                   {ticket.id}
                </td>
                <td className="px-4 py-5">
                   <div>
                     <p className="font-semibold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">{ticket.title}</p>
                   </div>
                </td>
                <td className="px-4 py-5 min-w-[200px]" onClick={(e) => e.stopPropagation()}>
                   <div className="flex flex-col space-y-2">
                     {onUpdateCategory ? (
                       <select 
                         className="px-2 py-1 text-[10px] font-black uppercase tracking-widest bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-300"
                         value={ticket.category}
                         onChange={(e) => onUpdateCategory(ticket.id, e.target.value)}
                       >
                         {categories.map(cat => (
                           <option key={cat} value={cat}>{cat}</option>
                         ))}
                       </select>
                     ) : (
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{ticket.category}</span>
                     )}
                     <span className="text-xs font-bold text-slate-600">{ticket.subCategory || 'No Subtype'}</span>
                   </div>
                </td>
                <td className="px-4 py-5">
                   <div className="flex items-center space-x-2">
                     <span className="text-sm font-medium">{ticket.requester}</span>
                   </div>
                </td>
                <td className="px-4 py-5 min-w-[180px]" onClick={(e) => e.stopPropagation()}>
                   {onAssignTicket ? (
                     <select 
                        className="w-full px-3 py-2 text-xs font-bold rounded-xl border-2 transition-all bg-slate-50 text-slate-700 focus:border-blue-500"
                        value={ticket.assignee || 'Unassigned'}
                        onChange={(e) => onAssignTicket(ticket.id, e.target.value)}
                      >
                        <option value="Unassigned">Unassigned</option>
                        {activeAdmins.map(admin => (
                          <option key={admin.id} value={admin.name}>{admin.name}</option>
                        ))}
                      </select>
                   ) : (
                     <span className={`text-xs font-medium px-2 py-1 rounded-lg ${ticket.assignee && ticket.assignee !== 'Unassigned' ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-400'}`}>
                       {ticket.assignee || 'Unassigned'}
                     </span>
                   )}
                </td>
                <td className="px-4 py-5 text-center">
                   <span className={`text-[10px] font-black uppercase tracking-widest ${COLORS.priority[ticket.priority]}`}>
                     {ticket.priority}
                   </span>
                </td>
                <td className="px-4 py-5 text-right">
                   <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase border tracking-widest ${COLORS.status[ticket.status]}`}>
                     {ticket.status.replace('_', ' ')}
                   </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredTickets.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-50">
            <i className="fas fa-folder-open text-6xl text-slate-200 mb-4"></i>
            <p className="text-slate-500 font-medium">No tickets found matching your search</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketList;
