import { api } from './api';
import type { 
  LoginCredentials, 
  RegisterData, 
  AuthResponse,
  APIResponse 
} from '../types';

class AuthService {
  /**
   * Register a new user
   */
  async register(userData: RegisterData): Promise<AuthResponse> {
    const response = await api.post<APIResponse<AuthResponse>>('/auth/register', userData);
    return response.data.data!;
  }

  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<APIResponse<AuthResponse>>('/auth/login', credentials);
    return response.data.data!;
  }

  /**
   * Verify JWT token
   */
  async verifyToken(token: string): Promise<{ user: any; message: string }> {
    const response = await api.post<APIResponse<{ user: any; message: string }>>(
      '/auth/verify-token',
      { token }
    );
    return response.data.data!;
  }

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<{ message: string; debug?: boolean }> {
    const response = await api.post<APIResponse<{ message: string; debug?: boolean }>>(
      '/auth/forgot-password',
      { email }
    );
    return response.data.data!;
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>(
      '/auth/reset-password',
      { token, password }
    );
    return response.data.data!;
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>(
      '/auth/change-password',
      { currentPassword, newPassword }
    );
    return response.data.data!;
  }

  /**
   * Logout user (client-side cleanup)
   */
  async logout(): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>('/auth/logout');
    return response.data.data!;
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>('/auth/send-verification');
    return response.data.data!;
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>(
      '/auth/verify-email',
      { token }
    );
    return response.data.data!;
  }

  /**
   * Send phone verification code
   */
  async sendPhoneVerification(): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>('/auth/send-phone-verification');
    return response.data.data!;
  }

  /**
   * Verify phone with code
   */
  async verifyPhone(code: string): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>(
      '/auth/verify-phone',
      { code }
    );
    return response.data.data!;
  }

  /**
   * Update user profile
   */
  async updateProfile(data: {
    firstName?: string;
    lastName?: string;
    profilePicture?: File;
    preferences?: any;
  }): Promise<{ user: any; message: string }> {
    // Handle file upload separately
    if (data.profilePicture) {
      const formData = new FormData();
      formData.append('profilePicture', data.profilePicture);
      
      if (data.firstName) formData.append('firstName', data.firstName);
      if (data.lastName) formData.append('lastName', data.lastName);
      if (data.preferences) formData.append('preferences', JSON.stringify(data.preferences));
      
      const response = await api.post<APIResponse<{ user: any; message: string }>>(
        '/users/profile',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data.data!;
    } else {
      const response = await api.put<APIResponse<{ user: any; message: string }>>(
        '/users/profile',
        data
      );
      return response.data.data!;
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(preferences: {
    language?: string;
    notifications?: {
      email?: boolean;
      sms?: boolean;
      push?: boolean;
    };
    currency?: string;
  }): Promise<{ user: any; message: string }> {
    const response = await api.put<APIResponse<{ user: any; message: string }>>(
      '/users/preferences',
      { preferences }
    );
    return response.data.data!;
  }

  /**
   * Get user profile
   */
  async getProfile(): Promise<any> {
    const response = await api.get<APIResponse<any>>('/users/profile');
    return response.data.data!;
  }

  /**
   * Deactivate account
   */
  async deactivateAccount(): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>('/users/deactivate');
    return response.data.data!;
  }

  /**
   * Delete account
   */
  async deleteAccount(): Promise<{ message: string }> {
    const response = await api.delete<APIResponse<{ message: string }>>('/users/account');
    return response.data.data!;
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<{
    totalGroupsJoined: number;
    activeGroupsCount: number;
    totalAmountContributed: number;
    totalAmountReceived: number;
    trustScore: number;
    badges: any[];
    ranking: number;
  }> {
    const response = await api.get<APIResponse<any>>('/users/stats');
    return response.data.data!;
  }

  /**
   * Generate referral code
   */
  async generateReferralCode(): Promise<{ referralCode: string }> {
    const response = await api.post<APIResponse<{ referralCode: string }>>('/users/referral-code');
    return response.data.data!;
  }

  /**
   * Get referral history
   */
  async getReferralHistory(): Promise<{
    referrals: any[];
    rewards: any[];
    totalReferrals: number;
    totalEarnings: number;
  }> {
    const response = await api.get<APIResponse<any>>('/users/referral-history');
    return response.data.data!;
  }

  /**
   * Get user achievements/badges
   */
  async getAchievements(): Promise<{
    badges: any[];
    achievements: any[];
    nextLevel: any;
    progress: number;
  }> {
    const response = await api.get<APIResponse<any>>('/users/achievements');
    return response.data.data!;
  }

  /**
   * Check if email is available
   */
  async checkEmailAvailability(email: string): Promise<{ available: boolean }> {
    const response = await api.post<APIResponse<{ available: boolean }>>(
      '/auth/check-email',
      { email }
    );
    return response.data.data!;
  }

  /**
   * Check if phone is available
   */
  async checkPhoneAvailability(phone: string): Promise<{ available: boolean }> {
    const response = await api.post<APIResponse<{ available: boolean }>>(
      '/auth/check-phone',
      { phone }
    );
    return response.data.data!;
  }

  /**
   * Get session information
   */
  async getSessionInfo(): Promise<{
    lastLogin: string;
    loginCount: number;
    deviceInfo: any;
    location: any;
    activeSessions: number;
  }> {
    const response = await api.get<APIResponse<any>>('/auth/session');
    return response.data.data!;
  }

  /**
   * Update security settings
   */
  async updateSecuritySettings(settings: {
    twoFactorEnabled?: boolean;
    loginNotifications?: boolean;
    sessionTimeout?: number;
  }): Promise<{ user: any; message: string }> {
    const response = await api.put<APIResponse<{ user: any; message: string }>>(
      '/users/security',
      settings
    );
    return response.data.data!;
  }

  /**
   * Enable/disable two-factor authentication
   */
  async toggleTwoFactor(enable: boolean, method?: 'sms' | 'app'): Promise<{
    enabled: boolean;
    qrCode?: string;
    backupCodes?: string[];
    message: string;
  }> {
    const response = await api.post<APIResponse<any>>('/auth/two-factor', { 
      enable, 
      method 
    });
    return response.data.data!;
  }

  /**
   * Verify two-factor authentication code
   */
  async verifyTwoFactor(code: string): Promise<{ message: string }> {
    const response = await api.post<APIResponse<{ message: string }>>(
      '/auth/verify-two-factor',
      { code }
    );
    return response.data.data!;
  }
}

export const authService = new AuthService();