export type EventType = 'Harusi' | 'Send-off' | 'Birthday' | 'Graduation' | 'Fundraiser' | 'Msiba' | 'Church event' | 'Community event' | 'Family event' | 'Other';

export type ContributorCategory = 'Family' | 'Friends' | 'Work' | 'Church' | 'Community' | 'Other';

export type PaymentMethod = 'Cash' | 'M-Pesa' | 'Airtel Money' | 'Mixx by Yas' | 'HaloPesa' | 'Bank' | 'Cheque' | 'Other';

export type CommitteeRole = 'Owner' | 'Chairperson' | 'Treasurer' | 'Secretary' | 'Communications' | 'Committee Member' | 'Viewer';

export type TaskStatus = 'To Do' | 'In Progress' | 'Completed' | 'Cancelled';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type MeetingAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';

export type UserRole = 'ADMIN' | 'CLIENT';
export type SystemRole = 'ADMIN' | 'CLIENT' | 'SUPER_ADMIN' | 'TENANT'; // Kept for backwards compatibility
export type TenantStatus = 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
export type EventStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface ClientAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  assignedEventId?: string;
  assignedEventName?: string;
  role: 'CLIENT' | 'ADMIN';
  status: 'ACTIVE' | 'DISABLED';
  createdAt: string;
  notes?: string;
}

export interface Tenant {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  email: string;
  status: TenantStatus;
  createdAt: string;
  lastActivity: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  smsBalance: number;
  systemRole?: SystemRole;
  role?: 'ADMIN' | 'CLIENT';
  tenantId: string;
}

export interface EventModel {
  id: string;
  qrCodeUrl?: string;
  tenantId: string;
  userId: string;
  name: string;
  eventType: EventType;
  date: string;
  location: string;
  description?: string;
  targetAmount: number;
  currency: string;
  deadline?: string;
  paymentMethods: PaymentMethod[];
  status: EventStatus;
  createdAt: string;
}

export interface Contributor {
  id: string;
  tenantId: string;
  eventId: string;
  name: string;
  phone: string;
  email?: string;
  location?: string;
  category: ContributorCategory;
  pledgedAmount: number;
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  tenantId: string;
  eventId: string;
  contributorId: string;
  contributorName?: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
  recordedBy: string;
  createdAt?: string;
}

export interface PledgeHistory {
  id: string;
  tenantId: string;
  eventId: string;
  contributorId: string;
  previousAmount: number;
  newAmount: number;
  changedBy: string;
  date: string;
  reason?: string;
}

export interface CommitteeMember {
  id: string;
  tenantId: string;
  eventId: string;
  name: string;
  phone: string;
  email?: string;
  role: CommitteeRole;
  responsibilities: string;
  status: 'Active' | 'Pending';
  lastActivity?: string;
}

export interface Meeting {
  id: string;
  tenantId: string;
  eventId: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description?: string;
  agenda: string[];
  minutes?: string;
  decisions?: string[];
  status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface MeetingAttendee {
  meetingId: string;
  memberId: string;
  status: MeetingAttendanceStatus;
}

export interface Task {
  id: string;
  tenantId: string;
  eventId: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  description?: string;
}

export interface BudgetItem {
  id: string;
  tenantId: string;
  eventId: string;
  category: 'Venue' | 'Food' | 'Decoration' | 'Photography' | 'Transport' | 'Entertainment' | 'Printing' | 'Other';
  title: string;
  plannedAmount: number;
  actualAmount: number;
  notes?: string;
}

export interface Announcement {
  id: string;
  tenantId: string;
  eventId: string;
  title: string;
  content: string;
  targetAudience: 'Committee' | 'Contributors' | 'Everyone';
  date: string;
  author: string;
}

export interface CustomSmsTemplate {
  id: string;
  tenantId?: string;
  eventId?: string;
  key: string;
  label: string;
  title: string;
  text: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface SmsCampaign {
  id: string;
  tenantId: string;
  eventId: string;
  title: string;
  audienceType: string;
  messageTemplate: string;
  recipientCount: number;
  sentCount: number;
  deliveredCount: number;
  failedCount: number;
  status: 'Draft' | 'Sent' | 'Scheduled' | 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'PARTIALLY_FAILED' | 'FAILED';
  date: string;
  batch_id?: string;
  estimatedCost?: number;
  actualCost?: number;
  successRate?: number;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  eventId?: string;
  action: string;
  details: string;
  userName: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  tenantId: string;
  eventId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'payment' | 'task' | 'meeting' | 'sms' | 'milestone' | 'contributor';
}
