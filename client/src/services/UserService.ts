import { User, UserProfile, UserPreferences, UserAddress, PaymentMethod } from '../types/Auth';

export class UserService {
  private static instance: UserService;
  private userProfiles: Map<string, UserProfile> = new Map();
  private userAddresses: Map<string, UserAddress[]> = new Map();
  private userPaymentMethods: Map<string, PaymentMethod[]> = new Map();

  private constructor() {
    this.initializeMockData();
  }

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  private initializeMockData(): void {
    // Initialize mock user profiles
    const mockProfiles: UserProfile[] = [
      {
        userId: 'user_1',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        bio: 'Travel enthusiast and adventure seeker',
        location: 'New York, NY',
        website: 'https://johndoe.com',
        socialLinks: {
          twitter: '@johndoe',
          instagram: '@johndoe_travels'
        },
        travelStats: {
          countriesVisited: 15,
          citiesVisited: 45,
          totalTrips: 28,
          milesFlown: 125000
        },
        loyaltyPrograms: [
          {
            program: 'Delta SkyMiles',
            membershipNumber: 'DL123456789',
            tier: 'Gold',
            points: 45000
          },
          {
            program: 'Marriott Bonvoy',
            membershipNumber: 'MB987654321',
            tier: 'Platinum',
            points: 125000
          }
        ]
      }
    ];

    mockProfiles.forEach(profile => {
      this.userProfiles.set(profile.userId, profile);
    });

    // Initialize mock addresses
    this.userAddresses.set('user_1', [
      {
        id: 'addr_1',
        type: 'home',
        isDefault: true,
        firstName: 'John',
        lastName: 'Doe',
        street: '123 Main Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        phone: '+1-555-0123'
      },
      {
        id: 'addr_2',
        type: 'work',
        isDefault: false,
        firstName: 'John',
        lastName: 'Doe',
        street: '456 Business Ave',
        city: 'New York',
        state: 'NY',
        zipCode: '10002',
        country: 'United States',
        phone: '+1-555-0123'
      }
    ]);
  }

  // Get user profile
  public async getUserProfile(userId: string): Promise<UserProfile | null> {
    await this.delay(200);
    return this.userProfiles.get(userId) || null;
  }

  // Update user profile
  public async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<{
    success: boolean;
    profile?: UserProfile;
    error?: string;
  }> {
    try {
      await this.delay(300);

      const existingProfile = this.userProfiles.get(userId);
      const updatedProfile: UserProfile = {
        userId,
        ...existingProfile,
        ...profileData,
        updatedAt: new Date().toISOString()
      };

      this.userProfiles.set(userId, updatedProfile);

      return {
        success: true,
        profile: updatedProfile
      };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to update profile'
      };
    }
  }

  // Get user preferences
  public async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    await this.delay(150);
    
    // In a real app, this would fetch from database
    // For demo, return default preferences
    return {
      currency: 'USD',
      language: 'en',
      timezone: 'America/New_York',
      notifications: {
        email: true,
        sms: true,
        push: true,
        marketing: false
      },
      privacy: {
        profileVisibility: 'public',
        showTravelStats: true,
        allowDataSharing: false
      },
      booking: {
        defaultPassengerInfo: true,
        savePaymentMethods: true,
        autoFillForms: true
      }
    };
  }

  // Update user preferences
  public async updateUserPreferences(userId: string, preferences: Partial<UserPreferences>): Promise<{
    success: boolean;
    preferences?: UserPreferences;
    error?: string;
  }> {
    try {
      await this.delay(250);

      const existingPreferences = await this.getUserPreferences(userId);
      const updatedPreferences: UserPreferences = {
        ...existingPreferences,
        ...preferences
      };

      // In a real app, save to database
      console.log('Updated preferences for user:', userId, updatedPreferences);

      return {
        success: true,
        preferences: updatedPreferences
      };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to update preferences'
      };
    }
  }

  // Get user addresses
  public async getUserAddresses(userId: string): Promise<UserAddress[]> {
    await this.delay(200);
    return this.userAddresses.get(userId) || [];
  }

  // Add user address
  public async addUserAddress(userId: string, address: Omit<UserAddress, 'id'>): Promise<{
    success: boolean;
    address?: UserAddress;
    error?: string;
  }> {
    try {
      await this.delay(300);

      const addressId = this.generateAddressId();
      const newAddress: UserAddress = {
        ...address,
        id: addressId
      };

      const existingAddresses = this.userAddresses.get(userId) || [];
      
      // If this is the first address or marked as default, make it default
      if (existingAddresses.length === 0 || address.isDefault) {
        // Remove default from other addresses
        existingAddresses.forEach(addr => addr.isDefault = false);
        newAddress.isDefault = true;
      }

      existingAddresses.push(newAddress);
      this.userAddresses.set(userId, existingAddresses);

      return {
        success: true,
        address: newAddress
      };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to add address'
      };
    }
  }

  // Update user address
  public async updateUserAddress(userId: string, addressId: string, addressData: Partial<UserAddress>): Promise<{
    success: boolean;
    address?: UserAddress;
    error?: string;
  }> {
    try {
      await this.delay(250);

      const addresses = this.userAddresses.get(userId) || [];
      const addressIndex = addresses.findIndex(addr => addr.id === addressId);

      if (addressIndex === -1) {
        return {
          success: false,
          error: 'Address not found'
        };
      }

      const updatedAddress = {
        ...addresses[addressIndex],
        ...addressData
      };

      // If setting as default, remove default from others
      if (addressData.isDefault) {
        addresses.forEach(addr => addr.isDefault = false);
        updatedAddress.isDefault = true;
      }

      addresses[addressIndex] = updatedAddress;
      this.userAddresses.set(userId, addresses);

      return {
        success: true,
        address: updatedAddress
      };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to update address'
      };
    }
  }

  // Delete user address
  public async deleteUserAddress(userId: string, addressId: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      await this.delay(200);

      const addresses = this.userAddresses.get(userId) || [];
      const filteredAddresses = addresses.filter(addr => addr.id !== addressId);

      if (filteredAddresses.length === addresses.length) {
        return {
          success: false,
          error: 'Address not found'
        };
      }

      // If deleted address was default, make first remaining address default
      const deletedAddress = addresses.find(addr => addr.id === addressId);
      if (deletedAddress?.isDefault && filteredAddresses.length > 0) {
        filteredAddresses[0].isDefault = true;
      }

      this.userAddresses.set(userId, filteredAddresses);

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to delete address'
      };
    }
  }

  // Get user travel statistics
  public async getUserTravelStats(userId: string): Promise<{
    countriesVisited: number;
    citiesVisited: number;
    totalTrips: number;
    milesFlown: number;
    favoriteDestinations: string[];
    recentTrips: Array<{
      destination: string;
      date: string;
      type: 'flight' | 'hotel' | 'package';
    }>;
  }> {
    await this.delay(300);

    const profile = this.userProfiles.get(userId);
    
    return {
      countriesVisited: profile?.travelStats?.countriesVisited || 0,
      citiesVisited: profile?.travelStats?.citiesVisited || 0,
      totalTrips: profile?.travelStats?.totalTrips || 0,
      milesFlown: profile?.travelStats?.milesFlown || 0,
      favoriteDestinations: ['New York', 'London', 'Tokyo', 'Paris', 'Sydney'],
      recentTrips: [
        { destination: 'London, UK', date: '2024-02-15', type: 'flight' },
        { destination: 'Tokyo, Japan', date: '2024-01-20', type: 'package' },
        { destination: 'Paris, France', date: '2023-12-10', type: 'hotel' }
      ]
    };
  }

  // Update travel statistics
  public async updateTravelStats(userId: string, stats: {
    countriesVisited?: number;
    citiesVisited?: number;
    totalTrips?: number;
    milesFlown?: number;
  }): Promise<{ success: boolean; error?: string }> {
    try {
      await this.delay(200);

      const profile = this.userProfiles.get(userId);
      if (profile) {
        profile.travelStats = {
          ...profile.travelStats,
          ...stats
        };
        this.userProfiles.set(userId, profile);
      }

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to update travel stats'
      };
    }
  }

  // Get loyalty programs
  public async getLoyaltyPrograms(userId: string): Promise<Array<{
    program: string;
    membershipNumber: string;
    tier: string;
    points: number;
  }>> {
    await this.delay(200);

    const profile = this.userProfiles.get(userId);
    return profile?.loyaltyPrograms || [];
  }

  // Add loyalty program
  public async addLoyaltyProgram(userId: string, program: {
    program: string;
    membershipNumber: string;
    tier: string;
    points: number;
  }): Promise<{ success: boolean; error?: string }> {
    try {
      await this.delay(250);

      const profile = this.userProfiles.get(userId);
      if (profile) {
        if (!profile.loyaltyPrograms) {
          profile.loyaltyPrograms = [];
        }
        profile.loyaltyPrograms.push(program);
        this.userProfiles.set(userId, profile);
      }

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to add loyalty program'
      };
    }
  }

  // Delete user account
  public async deleteUserAccount(userId: string, password: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      await this.delay(500);

      // In a real app, verify password and perform account deletion
      // This would involve:
      // 1. Verify password
      // 2. Cancel active bookings
      // 3. Process refunds
      // 4. Delete user data (GDPR compliance)
      // 5. Send confirmation email

      // For demo purposes, just remove from local storage
      this.userProfiles.delete(userId);
      this.userAddresses.delete(userId);
      this.userPaymentMethods.delete(userId);

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to delete account'
      };
    }
  }

  // Export user data (GDPR compliance)
  public async exportUserData(userId: string): Promise<{
    success: boolean;
    data?: any;
    downloadUrl?: string;
    error?: string;
  }> {
    try {
      await this.delay(1000);

      const profile = this.userProfiles.get(userId);
      const addresses = this.userAddresses.get(userId) || [];
      const paymentMethods = this.userPaymentMethods.get(userId) || [];

      const userData = {
        profile,
        addresses,
        paymentMethods: paymentMethods.map(pm => ({
          ...pm,
          // Remove sensitive data
          cardNumber: pm.cardNumber ? `****-****-****-${pm.cardNumber.slice(-4)}` : undefined
        })),
        exportDate: new Date().toISOString()
      };

      // In a real app, this would generate a downloadable file
      const downloadUrl = `/api/users/${userId}/export.json`;

      return {
        success: true,
        data: userData,
        downloadUrl
      };

    } catch (error) {
      return {
        success: false,
        error: 'Failed to export user data'
      };
    }
  }

  // Private helper methods
  private generateAddressId(): string {
    return 'addr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Search users (for admin purposes)
  public async searchUsers(query: string, filters?: {
    isVerified?: boolean;
    isLocked?: boolean;
    createdAfter?: string;
    createdBefore?: string;
  }): Promise<User[]> {
    await this.delay(400);

    // In a real app, this would search the database
    // For demo, return empty array
    return [];
  }

  // Get user activity log
  public async getUserActivityLog(userId: string, limit: number = 50): Promise<Array<{
    id: string;
    action: string;
    details: string;
    timestamp: string;
    ipAddress?: string;
    userAgent?: string;
  }>> {
    await this.delay(300);

    // Mock activity log
    return [
      {
        id: 'activity_1',
        action: 'login',
        details: 'User logged in successfully',
        timestamp: new Date().toISOString(),
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0...'
      },
      {
        id: 'activity_2',
        action: 'booking_created',
        details: 'Created flight booking BK123456',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        ipAddress: '192.168.1.1'
      },
      {
        id: 'activity_3',
        action: 'profile_updated',
        details: 'Updated profile information',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        ipAddress: '192.168.1.1'
      }
    ];
  }
}
