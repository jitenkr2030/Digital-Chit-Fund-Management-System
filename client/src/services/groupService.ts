import { api } from './api';
import type { 
  Group, 
  CreateGroupData, 
  FilterOptions, 
  SortOptions,
  APIResponse 
} from '../types';

interface GroupsResponse {
  data: Group[];
  pagination: any;
}

class GroupService {
  /**
   * Get user's groups with filters and pagination
   */
  async getGroups(params?: {
    page?: number;
    limit?: number;
    filters?: FilterOptions;
    sort?: SortOptions;
    search?: string;
  }): Promise<GroupsResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value.toString());
      });
    }
    if (params?.sort) {
      queryParams.append('sort', params.sort.field);
      queryParams.append('order', params.sort.direction);
    }

    const response = await api.get<APIResponse<GroupsResponse>>(`/groups?${queryParams.toString()}`);
    return response.data.data!;
  }

  /**
   * Get single group by ID
   */
  async getGroup(groupId: string): Promise<APIResponse<Group>> {
    const response = await api.get<APIResponse<Group>>(`/groups/${groupId}`);
    return response.data;
  }

  /**
   * Create a new group
   */
  async createGroup(groupData: CreateGroupData): Promise<APIResponse<Group>> {
    const response = await api.post<APIResponse<Group>>('/groups', groupData);
    return response.data;
  }

  /**
   * Update group
   */
  async updateGroup(groupId: string, data: Partial<CreateGroupData>): Promise<APIResponse<Group>> {
    const response = await api.put<APIResponse<Group>>(`/groups/${groupId}`, data);
    return response.data;
  }

  /**
   * Delete group
   */
  async deleteGroup(groupId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.delete<APIResponse<{ message: string }>>(`/groups/${groupId}`);
    return response.data;
  }

  /**
   * Join a group
   */
  async joinGroup(groupId: string, inviteCode?: string): Promise<APIResponse<Group>> {
    const data = inviteCode ? { inviteCode } : {};
    const response = await api.post<APIResponse<Group>>(`/groups/${groupId}/join`, data);
    return response.data;
  }

  /**
   * Leave a group
   */
  async leaveGroup(groupId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.post<APIResponse<{ message: string }>>(`/groups/${groupId}/leave`);
    return response.data;
  }

  /**
   * Invite member to group
   */
  async inviteMember(groupId: string, email: string): Promise<APIResponse<{ message: string; inviteLink?: string }>> {
    const response = await api.post<APIResponse<{ message: string; inviteLink?: string }>>(
      `/groups/${groupId}/invite`,
      { email }
    );
    return response.data;
  }

  /**
   * Remove member from group
   */
  async removeMember(groupId: string, userId: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.delete<APIResponse<{ message: string }>>(
      `/groups/${groupId}/members/${userId}`
    );
    return response.data;
  }

  /**
   * Get group members
   */
  async getGroupMembers(groupId: string): Promise<APIResponse<any[]>> {
    const response = await api.get<APIResponse<any[]>>(`/groups/${groupId}/members`);
    return response.data;
  }

  /**
   * Update member role/permissions
   */
  async updateMemberRole(groupId: string, userId: string, role: string): Promise<APIResponse<{ message: string }>> {
    const response = await api.put<APIResponse<{ message: string }>>(
      `/groups/${groupId}/members/${userId}`,
      { role }
    );
    return response.data;
  }

  /**
   * Get group statistics
   */
  async getGroupStats(groupId: string): Promise<APIResponse<any>> {
    const response = await api.get<APIResponse<any>>(`/groups/${groupId}/stats`);
    return response.data;
  }

  /**
   * Get group activity/audit log
   */
  async getGroupActivity(groupId: string, params?: { page?: number; limit?: number }): Promise<APIResponse<any>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await api.get<APIResponse<any>>(`/groups/${groupId}/activity?${queryParams.toString()}`);
    return response.data;
  }

  /**
   * Get available groups (discover)
   */
  async discoverGroups(params?: {
    page?: number;
    limit?: number;
    location?: string;
    category?: string;
  }): Promise<APIResponse<Group[]>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.location) queryParams.append('location', params.location);
    if (params?.category) queryParams.append('category', params.category);

    const response = await api.get<APIResponse<Group[]>>(`/groups/discover?${queryParams.toString()}`);
    return response.data;
  }

  /**
   * Search groups
   */
  async searchGroups(query: string, filters?: {
    minAmount?: number;
    maxAmount?: number;
    duration?: number;
    location?: string;
  }): Promise<APIResponse<Group[]>> {
    const queryParams = new URLSearchParams();
    queryParams.append('q', query);
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value.toString());
      });
    }

    const response = await api.get<APIResponse<Group[]>>(`/groups/search?${queryParams.toString()}`);
    return response.data;
  }

  /**
   * Get group contributions
   */
  async getGroupContributions(groupId: string, params?: {
    cycle?: number;
    memberId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<APIResponse<any[]>> {
    const queryParams = new URLSearchParams();
    
    if (params?.cycle) queryParams.append('cycle', params.cycle.toString());
    if (params?.memberId) queryParams.append('memberId', params.memberId);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await api.get<APIResponse<any[]>>(
      `/groups/${groupId}/contributions?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get group payouts
   */
  async getGroupPayouts(groupId: string, params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<APIResponse<any[]>> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const response = await api.get<APIResponse<any[]>>(
      `/groups/${groupId}/payouts?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get group ledger
   */
  async getGroupLedger(groupId: string, params?: {
    fromDate?: string;
    toDate?: string;
    memberId?: string;
  }): Promise<APIResponse<any>> {
    const queryParams = new URLSearchParams();
    
    if (params?.fromDate) queryParams.append('fromDate', params.fromDate);
    if (params?.toDate) queryParams.append('toDate', params.toDate);
    if (params?.memberId) queryParams.append('memberId', params.memberId);

    const response = await api.get<APIResponse<any>>(
      `/groups/${groupId}/ledger?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Export group data
   */
  async exportGroupData(groupId: string, format: 'pdf' | 'excel' | 'csv'): Promise<void> {
    const response = await api.get(`/groups/${groupId}/export`, {
      params: { format },
      responseType: 'blob',
    });

    // Create blob link to download
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `group-${groupId}-export.${format === 'excel' ? 'xlsx' : format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Get group insights/analytics
   */
  async getGroupInsights(groupId: string): Promise<APIResponse<{
    memberRetention: number;
    paymentOnTimeRate: number;
    averageBidAmount: number;
    participationTrend: any[];
    riskScore: number;
    recommendations: string[];
  }>> {
    const response = await api.get<APIResponse<any>>(`/groups/${groupId}/insights`);
    return response.data;
  }

  /**
   * Get group notifications
   */
  async getGroupNotifications(groupId: string): Promise<APIResponse<any[]>> {
    const response = await api.get<APIResponse<any[]>>(`/groups/${groupId}/notifications`);
    return response.data;
  }

  /**
   * Update group settings
   */
  async updateGroupSettings(groupId: string, settings: {
    rules?: any;
    chatEnabled?: boolean;
    whatsappGroupLink?: string;
    notifications?: any;
  }): Promise<APIResponse<Group>> {
    const response = await api.put<APIResponse<Group>>(`/groups/${groupId}/settings`, settings);
    return response.data;
  }

  /**
   * Generate group report
   */
  async generateGroupReport(groupId: string, type: 'monthly' | 'quarterly' | 'yearly'): Promise<APIResponse<{
    reportId: string;
    downloadUrl: string;
    expiresAt: string;
  }>> {
    const response = await api.post<APIResponse<any>>(`/groups/${groupId}/reports`, { type });
    return response.data;
  }

  /**
   * Get group templates
   */
  async getGroupTemplates(): Promise<APIResponse<any[]>> {
    const response = await api.get<APIResponse<any[]>>('/groups/templates');
    return response.data;
  }

  /**
   * Create group from template
   */
  async createGroupFromTemplate(templateId: string, customizations: any): Promise<APIResponse<Group>> {
    const response = await api.post<APIResponse<Group>>(`/groups/from-template/${templateId}`, customizations);
    return response.data;
  }

  /**
   * Validate group configuration
   */
  async validateGroupConfig(config: CreateGroupData): Promise<APIResponse<{
    valid: boolean;
    errors: string[];
    warnings: string[];
    suggestions: string[];
  }>> {
    const response = await api.post<APIResponse<any>>('/groups/validate', config);
    return response.data;
  }

  /**
   * Get group health status
   */
  async getGroupHealth(groupId: string): Promise<APIResponse<{
    status: 'healthy' | 'warning' | 'critical';
    score: number;
    issues: string[];
    recommendations: string[];
    lastChecked: string;
  }>> {
    const response = await api.get<APIResponse<any>>(`/groups/${groupId}/health`);
    return response.data;
  }
}

export const groupService = new GroupService();