
export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  TRASH = 'TRASH'
}

export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export enum TicketCategory {
  IT = 'IT Support',
  HR = 'Human Resources',
  FACILITIES = 'Facilities',
  FINANCE = 'Finance',
  OTHER = 'Other'
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  isAI?: boolean;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  subCategory?: string;
  requester: string;
  requesterEmail: string;
  assignee?: string;
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
  aiSummary?: string;
  image?: string; 
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  email: string;
  role: 'admin';
  name: string;
  createdAt: string;
  status: 'active' | 'pending';
}

export interface Notification {
  id: string;
  ticketId: string;
  recipientEmail: string; // Used to route private notifications to users
  subject: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  type: 'status' | 'comment' | 'assignment' | 'system';
}

export type ViewType = 'dashboard' | 'tickets' | 'settings' | 'reports' | 'export' | 'create' | 'users' | 'issue-types' | 'deleted-tickets';
export type AppRole = 'admin' | 'user';
