export interface User {
  id: string;
  email: string;
  password?: string; // Only included in backend operations
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  avatar?: string;
  isEmailVerified: boolean;
  isPhoneVerified?: boolean;
  isLocked?: boolean;
  lockReason?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt?: string;
  preferences: UserPreferences;
  passwordResetToken?: string;
  passwordResetExpires?: string;
  emailVerificationToken?: string;
  emailVerificationExpires?: string;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  role?: 'user' | 'admin' | 'agent';
}

export interface UserProfile {
  userId: string;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  };
  travelStats?: {
    countriesVisited: number;
    citiesVisited: number;
    totalTrips: number;
    milesFlown: number;
  };
  loyaltyPrograms?: Array<{
    program: string;
    membershipNumber: string;
    tier: string;
    points: number;
  }>;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPreferences {
  currency: string;
  language: string;
  timezone?: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    marketing?: boolean;
  };
  privacy?: {
    profileVisibility: 'public' | 'private' | 'friends';
    showTravelStats: boolean;
    allowDataSharing: boolean;
  };
  booking?: {
    defaultPassengerInfo: boolean;
    savePaymentMethods: boolean;
    autoFillForms: boolean;
  };
}

export interface UserAddress {
  id: string;
  type: 'home' | 'work' | 'billing' | 'other';
  isDefault: boolean;
  firstName: string;
  lastName: string;
  company?: string;
  street: string;
  street2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
  twoFactorCode?: string;
}

export interface RegisterData {
  email: string;
  password: string;
  confirmPassword?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  agreeToTerms: boolean;
  subscribeToNewsletter?: boolean;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  tokens?: TokenPair;
  message?: string;
  error?: string;
  requiresTwoFactor?: boolean;
  requiresEmailVerification?: boolean;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
  tokenType?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordReset {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface TwoFactorSetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface TwoFactorVerification {
  code: string;
  backupCode?: string;
}

export interface AuthSession {
  id: string;
  userId: string;
  deviceInfo: {
    userAgent: string;
    ipAddress: string;
    location?: string;
    deviceType: 'desktop' | 'mobile' | 'tablet';
  };
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface AuthProvider {
  id: string;
  name: string;
  type: 'oauth' | 'saml' | 'ldap';
  isEnabled: boolean;
  config: Record<string, any>;
}

export interface SocialAuthProvider {
  provider: 'google' | 'facebook' | 'twitter' | 'apple' | 'microsoft';
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  scope?: string[];
}

export interface AuthError {
  code: string;
  message: string;
  field?: string;
  details?: Record<string, any>;
}

export interface AuthValidation {
  isValid: boolean;
  errors: AuthError[];
  warnings?: string[];
}

export interface SecuritySettings {
  passwordLastChanged: string;
  twoFactorEnabled: boolean;
  activeSessions: number;
  loginAttempts: {
    count: number;
    lastAttempt?: string;
    lockedUntil?: string;
  };
  securityQuestions?: Array<{
    question: string;
    answer: string; // hashed
  }>;
}

export interface AuthAuditLog {
  id: string;
  userId: string;
  action: 'login' | 'logout' | 'register' | 'password_change' | 'password_reset' | 'email_verify' | 'two_factor_enable' | 'two_factor_disable';
  status: 'success' | 'failure' | 'pending';
  details: {
    ipAddress: string;
    userAgent: string;
    location?: string;
    failureReason?: string;
  };
  timestamp: string;
}

export interface AuthConfig {
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    preventReuse: number;
    maxAge: number; // days
  };
  sessionPolicy: {
    maxDuration: number; // minutes
    maxConcurrentSessions: number;
    requireReauthForSensitive: boolean;
  };
  lockoutPolicy: {
    maxAttempts: number;
    lockoutDuration: number; // minutes
    progressiveLockout: boolean;
  };
  twoFactorPolicy: {
    required: boolean;
    allowedMethods: ('totp' | 'sms' | 'email')[];
    backupCodesCount: number;
  };
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'bank_account';
  isDefault: boolean;
  cardNumber?: string; // masked
  cardType?: 'visa' | 'mastercard' | 'amex' | 'discover';
  expiryMonth?: number;
  expiryYear?: number;
  holderName?: string;
  billingAddress?: UserAddress;
  paypalEmail?: string;
  bankAccountLast4?: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface AuthContext {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  changePassword: (data: ChangePasswordRequest) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  resetPassword: (data: PasswordReset) => Promise<boolean>;
  verifyEmail: (token: string) => Promise<boolean>;
  setupTwoFactor: () => Promise<TwoFactorSetup>;
  enableTwoFactor: (code: string) => Promise<boolean>;
  disableTwoFactor: (password: string) => Promise<boolean>;
}
