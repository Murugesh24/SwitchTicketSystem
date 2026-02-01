
import React from 'react';

export const COLORS = {
  status: {
    OPEN: 'bg-blue-100 text-blue-700 border-blue-200',
    IN_PROGRESS: 'bg-amber-100 text-amber-700 border-amber-200',
    RESOLVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    CLOSED: 'bg-slate-100 text-slate-700 border-slate-200',
    TRASH: 'bg-red-50 text-red-700 border-red-200',
  },
  priority: {
    LOW: 'text-slate-500',
    MEDIUM: 'text-blue-500',
    HIGH: 'text-orange-500',
    URGENT: 'text-red-600 font-bold',
  }
};

export const INITIAL_TICKETS = [
  {
    id: 'SM-PLM-10001',
    title: 'Monitor flickering in Conference Room B',
    description: 'The main display in Conference Room B starts flickering after 10 minutes of use. Needs urgent check before the board meeting.',
    status: 'OPEN',
    priority: 'HIGH',
    category: 'IT Support',
    requester: 'Alice Johnson',
    requesterEmail: 'alice.j@office.com',
    assignee: 'Unassigned',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    comments: [],
    isDeleted: false
  },
  {
    id: 'SM-PLM-10002',
    title: 'New employee onboarding - John Doe',
    description: 'Provide laptop, access card, and email credentials for John Doe starting next Monday.',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    category: 'HR',
    requester: 'Bob Smith',
    requesterEmail: 'bob.s@office.com',
    assignee: 'Charlie Davis',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    comments: [
      { id: 'c1', author: 'Charlie Davis', text: 'Laptop has been ordered.', createdAt: new Date(Date.now() - 3600000).toISOString() }
    ],
    isDeleted: false
  }
];
