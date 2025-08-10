export interface PaymentMethod {
  id?: string;
  type: 'card' | 'paypal' | 'bank_transfer' | 'apple_pay' | 'google_pay';
  card?: CardDetails;
  paypal?: PayPalDetails;
  bankTransfer?: BankTransferDetails;
  isDefault?: boolean;
  createdAt?: string;
}

export interface CardDetails {
  number: string;
  expiryMonth: number;
  expiryYear: number;
  cvv: string;
  holderName: string;
  brand?: 'visa' | 'mastercard' | 'amex' | 'discover' | 'diners' | 'jcb';
  country?: string;
  fingerprint?: string;
}

export interface PayPalDetails {
  email: string;
  accountId?: string;
}

export interface BankTransferDetails {
  accountNumber: string;
  routingNumber: string;
  accountHolderName: string;
  bankName: string;
  accountType: 'checking' | 'savings';
}

export interface PaymentIntent {
  id: string;
  amount: number; // in cents
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'processing' | 'succeeded' | 'canceled' | 'refunded';
  clientSecret?: string;
  paymentMethod?: PaymentMethod;
  createdAt: string;
  confirmedAt?: string;
  refundedAt?: string;
  refundAmount?: number;
  refundReason?: string;
  metadata: Record<string, string>;
  receiptUrl?: string;
  failureReason?: string;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  receipt?: PaymentReceipt;
  paymentMethod?: string;
  error?: string;
  requiresAction?: boolean;
  actionUrl?: string;
}

export interface RefundResult {
  success: boolean;
  refundId?: string;
  amount?: number;
  estimatedArrival?: string;
  error?: string;
}

export interface PaymentReceipt {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  date: string;
  paymentMethod: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  downloadUrl?: string;
  items?: ReceiptItem[];
  taxes?: number;
  fees?: number;
  total?: number;
}

export interface ReceiptItem {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PaymentConfig {
  stripePublishableKey: string;
  paypalClientId: string;
  supportedCurrencies: string[];
  supportedPaymentMethods: PaymentMethodType[];
  minimumAmount: number;
  maximumAmount: number;
  processingFees: Record<string, { percentage: number; fixed: number }>;
}

export type PaymentMethodType = 'card' | 'paypal' | 'bank_transfer' | 'apple_pay' | 'google_pay';

export interface PaymentError {
  code: string;
  message: string;
  type: 'card_error' | 'validation_error' | 'api_error' | 'authentication_error';
  param?: string;
  declineCode?: string;
}

export interface PaymentValidation {
  isValid: boolean;
  errors: PaymentError[];
  warnings?: string[];
}

export interface SavedPaymentMethod {
  id: string;
  customerId: string;
  type: PaymentMethodType;
  displayName: string;
  isDefault: boolean;
  expiresAt?: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface PaymentSession {
  id: string;
  customerId?: string;
  amount: number;
  currency: string;
  paymentMethods: PaymentMethodType[];
  expiresAt: string;
  metadata: Record<string, any>;
  status: 'active' | 'expired' | 'completed';
}

export interface PaymentWebhook {
  id: string;
  type: string;
  data: {
    object: PaymentIntent | PaymentMethod | any;
  };
  createdAt: string;
  processed: boolean;
}

export interface PaymentAnalytics {
  totalTransactions: number;
  totalAmount: number;
  successRate: number;
  averageTransactionAmount: number;
  topPaymentMethods: Array<{
    method: PaymentMethodType;
    count: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    transactions: number;
    amount: number;
  }>;
  failureReasons: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
}

export interface PaymentDispute {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  reason: string;
  status: 'warning_needs_response' | 'warning_under_review' | 'warning_closed' | 'needs_response' | 'under_review' | 'charge_refunded' | 'won' | 'lost';
  createdAt: string;
  dueBy?: string;
  evidence?: {
    customerCommunication?: string;
    receipt?: string;
    shippingDocumentation?: string;
    refundPolicy?: string;
  };
}

export interface PaymentSubscription {
  id: string;
  customerId: string;
  status: 'active' | 'past_due' | 'canceled' | 'unpaid';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  amount: number;
  currency: string;
  interval: 'day' | 'week' | 'month' | 'year';
  intervalCount: number;
  paymentMethod: PaymentMethod;
  nextPaymentDate: string;
  trialEnd?: string;
  canceledAt?: string;
  metadata: Record<string, any>;
}
