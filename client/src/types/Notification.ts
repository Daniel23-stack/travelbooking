export type NotificationChannel = 'email' | 'sms' | 'push' | 'in_app';

export type NotificationStatus = 'pending' | 'sent' | 'delivered' | 'failed' | 'cancelled';

export type NotificationType = 
  | 'booking_confirmation'
  | 'booking_cancellation'
  | 'booking_modification'
  | 'payment_confirmation'
  | 'payment_failed'
  | 'flight_reminder'
  | 'check_in_reminder'
  | 'flight_delay'
  | 'flight_cancellation'
  | 'gate_change'
  | 'promotional'
  | 'system_alert';

export interface Notification {
  id: string;
  templateId: string;
  type?: NotificationType;
  channel: NotificationChannel;
  recipient: string;
  subject: string;
  body: string;
  variables: Record<string, any>;
  status: NotificationStatus;
  createdAt: string;
  scheduledFor?: string;
  sentAt?: string;
  deliveredAt?: string;
  failedAt?: string;
  failureReason?: string;
  retryCount?: number;
  metadata?: Record<string, any>;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  channel: NotificationChannel;
  type?: NotificationType;
  subject: string;
  body: string;
  variables: string[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface NotificationPreferences {
  userId: string;
  email: {
    enabled: boolean;
    bookingConfirmations: boolean;
    flightReminders: boolean;
    promotions: boolean;
    systemAlerts: boolean;
  };
  sms: {
    enabled: boolean;
    bookingConfirmations: boolean;
    flightReminders: boolean;
    urgentAlerts: boolean;
  };
  push: {
    enabled: boolean;
    bookingUpdates: boolean;
    flightAlerts: boolean;
    promotions: boolean;
  };
  inApp: {
    enabled: boolean;
    allNotifications: boolean;
  };
  timezone: string;
  language: string;
}

export interface NotificationRule {
  id: string;
  name: string;
  trigger: NotificationTrigger;
  templateId: string;
  channel: NotificationChannel;
  delay?: number; // in minutes
  conditions?: NotificationCondition[];
  isActive: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface NotificationTrigger {
  event: string;
  conditions: Record<string, any>;
}

export interface NotificationCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in' | 'not_in';
  value: any;
}

export interface NotificationBatch {
  id: string;
  name: string;
  templateId: string;
  channel: NotificationChannel;
  recipients: string[];
  variables: Record<string, Record<string, any>>;
  scheduledFor?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  processedAt?: string;
  totalRecipients: number;
  successCount: number;
  failureCount: number;
}

export interface NotificationAnalytics {
  totalSent: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  unsubscribeRate: number;
  bounceRate: number;
  channelBreakdown: Array<{
    channel: NotificationChannel;
    sent: number;
    delivered: number;
    failed: number;
  }>;
  typeBreakdown: Array<{
    type: NotificationType;
    sent: number;
    delivered: number;
    opened: number;
  }>;
  timeSeriesData: Array<{
    date: string;
    sent: number;
    delivered: number;
    opened: number;
  }>;
}

export interface NotificationWebhook {
  id: string;
  url: string;
  events: NotificationType[];
  secret: string;
  isActive: boolean;
  retryPolicy: {
    maxRetries: number;
    backoffMultiplier: number;
    initialDelay: number;
  };
  headers?: Record<string, string>;
}

export interface NotificationQueue {
  id: string;
  notificationId: string;
  priority: number;
  scheduledFor: string;
  attempts: number;
  maxAttempts: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  createdAt: string;
  processedAt?: string;
  error?: string;
}

export interface NotificationProvider {
  id: string;
  name: string;
  type: NotificationChannel;
  config: Record<string, any>;
  isActive: boolean;
  priority: number;
  rateLimits: {
    perSecond: number;
    perMinute: number;
    perHour: number;
    perDay: number;
  };
}

export interface NotificationLog {
  id: string;
  notificationId: string;
  event: 'created' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'failed' | 'unsubscribed';
  timestamp: string;
  metadata?: Record<string, any>;
  userAgent?: string;
  ipAddress?: string;
}

export interface NotificationSubscription {
  id: string;
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userAgent: string;
  createdAt: string;
  lastUsedAt?: string;
  isActive: boolean;
}

export interface InAppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isRead: boolean;
  isArchived: boolean;
  actionUrl?: string;
  actionText?: string;
  imageUrl?: string;
  createdAt: string;
  readAt?: string;
  expiresAt?: string;
  metadata?: Record<string, any>;
}
