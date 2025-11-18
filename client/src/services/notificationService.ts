import { api } from './api';
import type { 
  Notification, 
  FilterOptions,
  APIResponse 
} from '../types';

interface NotificationsResponse {
  data: Notification[];
  pagination: any;
  unreadCount: number;
}

class NotificationService {
  /**
   * Get notifications with filters and pagination
   */
  async getNotifications(params?: {
    page?: number;
    limit?: number;
    filters?: FilterOptions;
  }): Promise<NotificationsResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value.toString());
      });
    }

    const response = await api.get<APIResponse<NotificationsResponse>>(
      `/notifications?${queryParams.toString()}`
    );
    return response.data.data!;
  }

  /**
   * Get unread notifications count
   */
  async getUnreadCount(): Promise<{ count: number }> {
    const response = await api.get<APIResponse<{ count: number }>>('/notifications/unread/count');
    return response.data.data!;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.patch<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}/read`
    );
    return response.data;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<APIResponse<{ message: string }>> {
    const response = await api.patch<APIResponse<{ message: string }>>('/notifications/read-all');
    return response.data;
  }

  /**
   * Mark notification as clicked
   */
  async markAsClicked(notificationId: string, action?: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.patch<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}/clicked`,
      { action }
    );
    return response.data;
  }

  /**
   * Archive notification
   */
  async archiveNotification(notificationId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.patch<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}/archive`
    );
    return response.data;
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.delete<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}`
    );
    return response.data;
  }

  /**
   * Get notification by ID
   */
  async getNotification(notificationId: string): Promise<APIResponse<Notification>> {
    const response = await api.get<APIResponse<Notification>>(`/notifications/${notificationId}`);
    return response.data;
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(preferences: {
    category: string;
    channel: string;
    enabled: boolean;
  }): Promise<APIResponse<{ message: string }>> {
    const response = await api.put<APIResponse<{ message: string }>>(
      '/notifications/preferences',
      { preferences }
    );
    return response.data;
  }

  /**
   * Get notification preferences
   */
  async getPreferences(): Promise<APIResponse<any>> {
    const response = await api.get<APIResponse<any>>('/notifications/preferences');
    return response.data;
  }

  /**
   * Get notification settings
   */
  async getSettings(): Promise<APIResponse<{
    email: boolean;
    sms: boolean;
    push: boolean;
    quietHours: {
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
  }>> {
    const response = await api.get<APIResponse<any>>('/notifications/settings');
    return response.data;
  }

  /**
   * Update notification settings
   */
  async updateSettings(settings: {
    email?: boolean;
    sms?: boolean;
    push?: boolean;
    quietHours?: {
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
  }): Promise<APIResponse<{ message: string }>> {
    const response = await api.put<APIResponse<{ message: string }>>(
      '/notifications/settings',
      settings
    );
    return response.data;
  }

  /**
   * Get notification history
   */
  async getHistory(params?: {
    startDate?: string;
    endDate?: string;
    type?: string;
    page?: number;
    limit?: number;
  }): Promise<APIResponse<Notification[]>> {
    const queryParams = new URLSearchParams();
    
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await api.get<APIResponse<Notification[]>>(
      `/notifications/history?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get notification analytics
   */
  async getAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    groupId?: string;
  }): Promise<APIResponse<{
    totalSent: number;
    totalRead: number;
    totalClicked: number;
    openRate: number;
    clickRate: number;
    byChannel: any;
    byType: any;
    byDay: any[];
  }>> {
    const queryParams = new URLSearchParams();
    
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.groupId) queryParams.append('groupId', params.groupId);

    const response = await api.get<APIResponse<any>>(
      `/notifications/analytics?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Test notification delivery
   */
  async testNotification(channel: 'email' | 'sms' | 'push'): Promise<APIResponse<{ message: string }>> {
    const response = await api.post<APIResponse<{ message: string }>>(
      '/notifications/test',
      { channel }
    );
    return response.data;
  }

  /**
   * Create bulk notification (admin only)
   */
  async createBulkNotification(data: {
    userIds?: string[];
    groups?: string[];
    title: string;
    message: string;
    type: string;
    category: string;
    priority: string;
    channels: string[];
    scheduledFor?: string;
  }): Promise<APIResponse<{ batchId: string; message: string }>> {
    const response = await api.post<APIResponse<any>>('/notifications/bulk', data);
    return response.data;
  }

  /**
   * Cancel scheduled notification
   */
  async cancelScheduled(notificationId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.patch<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}/cancel`
    );
    return response.data;
  }

  /**
   * Resend notification
   */
  async resend(notificationId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.post<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}/resend`
    );
    return response.data;
  }

  /**
   * Get notification templates
   */
  async getTemplates(): Promise<APIResponse<any[]>> {
    const response = await api.get<APIResponse<any[]>>('/notifications/templates');
    return response.data;
  }

  /**
   * Create notification template
   */
  async createTemplate(template: {
    name: string;
    type: string;
    title: string;
    message: string;
    variables: string[];
  }): Promise<APIResponse<{ templateId: string; message: string }>> {
    const response = await api.post<APIResponse<any>>('/notifications/templates', template);
    return response.data;
  }

  /**
   * Update notification template
   */
  async updateTemplate(templateId: string, template: any): Promise<APIResponse<{ message: string }>> {
    const response = await api.put<APIResponse<{ message: string }>>(
      `/notifications/templates/${templateId}`,
      template
    );
    return response.data;
  }

  /**
   * Delete notification template
   */
  async deleteTemplate(templateId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.delete<APIResponse<{ message: string }>>(
      `/notifications/templates/${templateId}`
    );
    return response.data;
  }

  /**
   * Get notification delivery status
   */
  async getDeliveryStatus(notificationId: string): Promise<APIResponse<{
    channels: any;
    attempts: any[];
    errors: string[];
  }>> {
    const response = await api.get<APIResponse<any>>(`/notifications/${notificationId}/status`);
    return response.data;
  }

  /**
   * Retry failed delivery
   */
  async retryDelivery(notificationId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.post<APIResponse<{ message: string }>>(
      `/notifications/${notificationId}/retry`
    );
    return response.data;
  }
}

export const notificationService = new NotificationService();