import { User, LoginCredentials, RegisterData, AuthResponse, TokenPair, PasswordResetRequest } from '../types/Auth';
import { UserService } from './UserService';

export class AuthService {
  private static instance: AuthService;
  private users: Map<string, User> = new Map();
  private sessions: Map<string, { userId: string; expiresAt: Date; refreshToken: string }> = new Map();
  private currentUser: User | null = null;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private userService: UserService;

  private constructor() {
    this.userService = UserService.getInstance();
    this.initializeMockUsers();
    this.loadStoredAuth();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private initializeMockUsers(): void {
    // Create demo users
    const demoUsers = [
      {
        id: 'user_1',
        email: 'john.doe@example.com',
        password: this.hashPassword('password123'),
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1-555-0123',
        dateOfBirth: '1990-05-15',
        isEmailVerified: true,
        createdAt: new Date('2023-01-15').toISOString(),
        lastLoginAt: new Date().toISOString(),
        preferences: {
          currency: 'USD',
          language: 'en',
          notifications: {
            email: true,
            sms: true,
            push: true
          }
        }
      },
      {
        id: 'user_2',
        email: 'jane.smith@example.com',
        password: this.hashPassword('securepass456'),
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '+1-555-0456',
        dateOfBirth: '1985-08-22',
        isEmailVerified: true,
        createdAt: new Date('2023-02-10').toISOString(),
        preferences: {
          currency: 'EUR',
          language: 'en',
          notifications: {
            email: true,
            sms: false,
            push: true
          }
        }
      }
    ];

    demoUsers.forEach(user => {
      this.users.set(user.email, user as User);
    });
  }

  // Register new user
  public async register(registerData: RegisterData): Promise<AuthResponse> {
    try {
      // Validate registration data
      const validation = this.validateRegistrationData(registerData);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', ')
        };
      }

      // Check if user already exists
      if (this.users.has(registerData.email)) {
        return {
          success: false,
          error: 'User with this email already exists'
        };
      }

      // Create new user
      const userId = this.generateUserId();
      const hashedPassword = this.hashPassword(registerData.password);

      const newUser: User = {
        id: userId,
        email: registerData.email,
        password: hashedPassword,
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        phone: registerData.phone,
        dateOfBirth: registerData.dateOfBirth,
        isEmailVerified: false,
        createdAt: new Date().toISOString(),
        preferences: {
          currency: 'USD',
          language: 'en',
          notifications: {
            email: true,
            sms: true,
            push: true
          }
        }
      };

      this.users.set(registerData.email, newUser);

      // Generate tokens
      const tokens = this.generateTokens(newUser);

      // Create session
      this.createSession(userId, tokens.refreshToken);

      // Set current user
      this.currentUser = newUser;
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;

      // Store in localStorage
      this.storeAuth(tokens);

      // Send verification email (mock)
      await this.sendVerificationEmail(newUser.email);

      return {
        success: true,
        user: this.sanitizeUser(newUser),
        tokens,
        message: 'Registration successful! Please check your email to verify your account.'
      };

    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Registration failed. Please try again.'
      };
    }
  }

  // Login user
  public async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Simulate API delay
      await this.delay(800);

      // Find user
      const user = this.users.get(credentials.email);
      if (!user) {
        return {
          success: false,
          error: 'Invalid email or password'
        };
      }

      // Verify password
      const isPasswordValid = this.verifyPassword(credentials.password, user.password);
      if (!isPasswordValid) {
        return {
          success: false,
          error: 'Invalid email or password'
        };
      }

      // Check if account is locked
      if (user.isLocked) {
        return {
          success: false,
          error: 'Account is locked. Please contact support.'
        };
      }

      // Generate tokens
      const tokens = this.generateTokens(user);

      // Create session
      this.createSession(user.id, tokens.refreshToken);

      // Update last login
      user.lastLoginAt = new Date().toISOString();

      // Set current user
      this.currentUser = user;
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;

      // Store in localStorage
      this.storeAuth(tokens);

      return {
        success: true,
        user: this.sanitizeUser(user),
        tokens,
        message: 'Login successful!'
      };

    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Login failed. Please try again.'
      };
    }
  }

  // Logout user
  public async logout(): Promise<{ success: boolean }> {
    try {
      // Remove session
      if (this.refreshToken) {
        const session = Array.from(this.sessions.entries())
          .find(([, s]) => s.refreshToken === this.refreshToken);
        if (session) {
          this.sessions.delete(session[0]);
        }
      }

      // Clear current user and tokens
      this.currentUser = null;
      this.accessToken = null;
      this.refreshToken = null;

      // Clear localStorage
      this.clearStoredAuth();

      return { success: true };

    } catch (error) {
      console.error('Logout error:', error);
      return { success: false };
    }
  }

  // Refresh access token
  public async refreshAccessToken(): Promise<{ success: boolean; accessToken?: string; error?: string }> {
    try {
      if (!this.refreshToken) {
        return { success: false, error: 'No refresh token available' };
      }

      // Find session
      const session = Array.from(this.sessions.entries())
        .find(([, s]) => s.refreshToken === this.refreshToken);

      if (!session || session[1].expiresAt < new Date()) {
        return { success: false, error: 'Invalid or expired refresh token' };
      }

      // Find user
      const user = Array.from(this.users.values())
        .find(u => u.id === session[1].userId);

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Generate new access token
      const newAccessToken = this.generateAccessToken(user);
      this.accessToken = newAccessToken;

      // Update stored token
      const storedAuth = localStorage.getItem('travel_app_auth');
      if (storedAuth) {
        const authData = JSON.parse(storedAuth);
        authData.accessToken = newAccessToken;
        localStorage.setItem('travel_app_auth', JSON.stringify(authData));
      }

      return { success: true, accessToken: newAccessToken };

    } catch (error) {
      console.error('Token refresh error:', error);
      return { success: false, error: 'Token refresh failed' };
    }
  }

  // Get current user
  public getCurrentUser(): User | null {
    return this.currentUser ? this.sanitizeUser(this.currentUser) : null;
  }

  // Check if user is authenticated
  public isAuthenticated(): boolean {
    return this.currentUser !== null && this.accessToken !== null && this.isTokenValid(this.accessToken);
  }

  // Verify email
  public async verifyEmail(token: string): Promise<{ success: boolean; error?: string }> {
    try {
      // In a real app, this would verify the token and update the user
      // For demo purposes, we'll just mark the current user as verified
      if (this.currentUser) {
        this.currentUser.isEmailVerified = true;
        this.users.set(this.currentUser.email, this.currentUser);
        return { success: true };
      }

      return { success: false, error: 'User not found' };

    } catch (error) {
      return { success: false, error: 'Email verification failed' };
    }
  }

  // Request password reset
  public async requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const user = this.users.get(email);
      if (!user) {
        // Don't reveal if email exists for security
        return { success: true };
      }

      // Generate reset token (mock)
      const resetToken = this.generateResetToken();
      
      // Store reset token (in real app, this would be in database with expiration)
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = new Date(Date.now() + 3600000).toISOString(); // 1 hour

      // Send reset email (mock)
      await this.sendPasswordResetEmail(email, resetToken);

      return { success: true };

    } catch (error) {
      return { success: false, error: 'Password reset request failed' };
    }
  }

  // Reset password
  public async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Find user with reset token
      const user = Array.from(this.users.values())
        .find(u => u.passwordResetToken === token && 
                   u.passwordResetExpires && 
                   new Date(u.passwordResetExpires) > new Date());

      if (!user) {
        return { success: false, error: 'Invalid or expired reset token' };
      }

      // Validate new password
      const passwordValidation = this.validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return { success: false, error: passwordValidation.errors.join(', ') };
      }

      // Update password
      user.password = this.hashPassword(newPassword);
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;

      // Invalidate all sessions for this user
      this.invalidateUserSessions(user.id);

      return { success: true };

    } catch (error) {
      return { success: false, error: 'Password reset failed' };
    }
  }

  // Change password
  public async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.currentUser) {
        return { success: false, error: 'User not authenticated' };
      }

      // Verify current password
      const isCurrentPasswordValid = this.verifyPassword(currentPassword, this.currentUser.password);
      if (!isCurrentPasswordValid) {
        return { success: false, error: 'Current password is incorrect' };
      }

      // Validate new password
      const passwordValidation = this.validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return { success: false, error: passwordValidation.errors.join(', ') };
      }

      // Update password
      this.currentUser.password = this.hashPassword(newPassword);
      this.users.set(this.currentUser.email, this.currentUser);

      return { success: true };

    } catch (error) {
      return { success: false, error: 'Password change failed' };
    }
  }

  // Private helper methods
  private validateRegistrationData(data: RegisterData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.email || !this.isValidEmail(data.email)) {
      errors.push('Valid email is required');
    }

    if (!data.password) {
      errors.push('Password is required');
    } else {
      const passwordValidation = this.validatePassword(data.password);
      if (!passwordValidation.isValid) {
        errors.push(...passwordValidation.errors);
      }
    }

    if (!data.firstName || data.firstName.trim().length < 2) {
      errors.push('First name must be at least 2 characters');
    }

    if (!data.lastName || data.lastName.trim().length < 2) {
      errors.push('Last name must be at least 2 characters');
    }

    if (data.phone && !this.isValidPhone(data.phone)) {
      errors.push('Valid phone number is required');
    }

    return { isValid: errors.length === 0, errors };
  }

  private validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return { isValid: errors.length === 0, errors };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidPhone(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }

  private hashPassword(password: string): string {
    // In a real app, use bcrypt or similar
    // This is a simple hash for demo purposes
    return btoa(password + 'salt_key_travel_app');
  }

  private verifyPassword(password: string, hashedPassword: string): boolean {
    return this.hashPassword(password) === hashedPassword;
  }

  private generateTokens(user: User): TokenPair {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken();

    return { accessToken, refreshToken };
  }

  private generateAccessToken(user: User): string {
    const payload = {
      userId: user.id,
      email: user.email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (15 * 60) // 15 minutes
    };

    // In a real app, use proper JWT library
    return btoa(JSON.stringify(payload)) + '.signature';
  }

  private generateRefreshToken(): string {
    return 'refresh_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
  }

  private generateResetToken(): string {
    return 'reset_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
  }

  private generateUserId(): string {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private isTokenValid(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[0]));
      return payload.exp > Math.floor(Date.now() / 1000);
    } catch {
      return false;
    }
  }

  private createSession(userId: string, refreshToken: string): void {
    const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    this.sessions.set(sessionId, {
      userId,
      refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });
  }

  private invalidateUserSessions(userId: string): void {
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(sessionId);
      }
    }
  }

  private sanitizeUser(user: User): User {
    const { password, passwordResetToken, passwordResetExpires, ...sanitizedUser } = user;
    return sanitizedUser as User;
  }

  private storeAuth(tokens: TokenPair): void {
    const authData = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.sanitizeUser(this.currentUser!)
    };
    localStorage.setItem('travel_app_auth', JSON.stringify(authData));
  }

  private loadStoredAuth(): void {
    try {
      const storedAuth = localStorage.getItem('travel_app_auth');
      if (storedAuth) {
        const authData = JSON.parse(storedAuth);
        
        if (this.isTokenValid(authData.accessToken)) {
          this.accessToken = authData.accessToken;
          this.refreshToken = authData.refreshToken;
          this.currentUser = authData.user;
        } else if (authData.refreshToken) {
          // Try to refresh token
          this.refreshToken = authData.refreshToken;
          this.refreshAccessToken();
        }
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
      this.clearStoredAuth();
    }
  }

  private clearStoredAuth(): void {
    localStorage.removeItem('travel_app_auth');
  }

  private async sendVerificationEmail(email: string): Promise<void> {
    // Mock email sending
    console.log(`Verification email sent to ${email}`);
  }

  private async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    // Mock email sending
    console.log(`Password reset email sent to ${email} with token: ${token}`);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
