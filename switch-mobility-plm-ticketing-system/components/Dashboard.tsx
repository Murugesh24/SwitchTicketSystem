
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { Ticket, TicketStatus } from '../types';

interface DashboardProps {
  tickets: Ticket[];
}

const Dashboard: React.FC<DashboardProps> = ({ tickets }) => {
  const statusData = [
    { name: 'Open', value: tickets.filter(t => t.status === TicketStatus.OPEN).length },
    { name: 'In Progress', value: tickets.filter(t => t.status === TicketStatus.IN_PROGRESS).length },
    { name: 'Resolved', value: tickets.filter(t => t.status === TicketStatus.RESOLVED).length },
    { name: 'Closed', value: tickets.filter(t => t.status === TicketStatus.CLOSED).length },
  ];

  const categoryData = [
    { name: 'IT', value: tickets.filter(t => t.category.includes('IT')).length },
    { name: 'HR', value: tickets.filter(t => t.category.includes('HR')).length },
    { name: 'Fac', value: tickets.filter(t => t.category.includes('Fac')).length },
    { name: 'Fin', value: tickets.filter(t => t.category.includes('Fin')).length },
  ];

  const COLORS_CHART = ['#3b82f6', '#f59e0b', '#10b981', '#64748b'];

  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-y-auto">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">System Overview</h1>
        <p className="text-slate-500">Real-time performance metrics and ticket volume</p>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Tickets', val: tickets.length, color: 'text-blue-600', icon: 'fa-ticket' },
          { label: 'Unresolved', val: tickets.filter(t => t.status !== TicketStatus.CLOSED && t.status !== TicketStatus.RESOLVED).length, color: 'text-amber-600', icon: 'fa-clock' },
          { label: 'Avg Resolution Time', val: '4.2h', color: 'text-emerald-600', icon: 'fa-bolt' },
          { label: 'User Satisfaction', val: '98%', color: 'text-purple-600', icon: 'fa-smile' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl desktop-shadow border border-slate-100 flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color.replace('text-', 'bg-')}/10 ${stat.color}`}>
              <i className={`fas ${stat.icon} text-xl`}></i>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.val}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Volume */}
        <div className="bg-white p-6 rounded-2xl desktop-shadow border border-slate-100">
          <h3 className="text-lg font-semibold mb-6 flex items-center">
            <i className="fas fa-chart-line mr-2 text-blue-500"></i>
            Weekly Ticket Volume
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { day: 'Mon', count: 12 },
                { day: 'Tue', count: 19 },
                { day: 'Wed', count: 15 },
                { day: 'Thu', count: 22 },
                { day: 'Fri', count: 30 },
                { day: 'Sat', count: 5 },
                { day: 'Sun', count: 2 },
              ]}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-2xl desktop-shadow border border-slate-100">
          <h3 className="text-lg font-semibold mb-6 flex items-center">
            <i className="fas fa-chart-pie mr-2 text-blue-500"></i>
            Current Status Distribution
          </h3>
          <div className="h-64 flex">
            <ResponsiveContainer width="60%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_CHART[index % COLORS_CHART.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 flex flex-col justify-center space-y-3 pl-4">
              {statusData.map((item, i) => (
                <div key={i} className="flex items-center space-x-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS_CHART[i % COLORS_CHART.length] }}></div>
                  <span className="text-slate-500 flex-1">{item.name}</span>
                  <span className="font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
