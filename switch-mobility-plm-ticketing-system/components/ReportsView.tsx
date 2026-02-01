
import React from 'react';
import { Ticket } from '../types';
import * as XLSX from 'xlsx';

interface ReportsViewProps {
  tickets: Ticket[];
}

const ReportsView: React.FC<ReportsViewProps> = ({ tickets }) => {
  const exportToExcel = () => {
    const exportData = tickets.map(t => ({
      'Reference ID': t.id,
      'Subject': t.title,
      'Category': t.category,
      'Sub-Category': t.subCategory || 'None',
      'Priority Level': t.priority,
      'Current Status': t.status.replace('_', ' '),
      'Requested By': t.requester,
      'Requester Email': t.requesterEmail,
      'Assigned To': t.assignee || 'Unassigned',
      'Created Timestamp': new Date(t.createdAt).toLocaleString(),
      'Last Modified': new Date(t.updatedAt).toLocaleString(),
      'Description Summary': t.description.substring(0, 100) + (t.description.length > 100 ? '...' : '')
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ticket Logs");
    const dateStr = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `Switch_Mobility_PLM_Report_${dateStr}.xlsx`);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 h-full overflow-y-auto">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">System Performance Reports</h1>
          <p className="text-slate-500">Export system logs for internal review and office records.</p>
        </div>
        <button 
          onClick={exportToExcel}
          className="px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all flex items-center shadow-lg shadow-emerald-500/20"
        >
          <i className="fas fa-file-excel mr-2 text-lg"></i>
          Export Reports (.xlsx)
        </button>
      </header>

      {/* Stats Summary Card */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white flex items-center justify-around shadow-2xl">
        <div className="text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Total Logged</p>
          <p className="text-4xl font-bold">{tickets.length}</p>
        </div>
        <div className="h-12 w-[1px] bg-slate-800"></div>
        <div className="text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Completion Rate</p>
          <p className="text-4xl font-bold">
            {Math.round((tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length / (tickets.length || 1)) * 100)}%
          </p>
        </div>
      </div>

      {/* Ledger Preview */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden mb-12">
        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-bold text-slate-800">Ticket Log Preview</h3>
          <span className="text-xs font-bold text-slate-400 uppercase">Standardized Formatting</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-widest sticky top-0">
              <tr>
                <th className="px-8 py-4">Reference</th>
                <th className="px-4 py-4">Subject Matter</th>
                <th className="px-4 py-4">Requester Email</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Priority</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-8 py-4 text-right">Modified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tickets.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-4 font-mono text-xs font-bold text-blue-600">{t.id}</td>
                  <td className="px-4 py-4 font-medium text-slate-800">{t.title}</td>
                  <td className="px-4 py-4 text-slate-400 italic text-xs">{t.requesterEmail}</td>
                  <td className="px-4 py-4 text-slate-500">{t.category}</td>
                  <td className="px-4 py-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="flex items-center">
                      <div className={`w-1.5 h-1.5 rounded-full mr-2 ${t.status === 'OPEN' ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
                      {t.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-right text-slate-400 text-xs">
                    {new Date(t.updatedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsView;
