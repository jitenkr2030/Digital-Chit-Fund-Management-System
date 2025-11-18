import { io, Socket } from 'socket.io-client';
import { store } from '../store/store';
import { addNotification, incrementUnreadCount } from '../store/slices/notificationSlice';
import { addUINotification } from '../store/slices/uiSlice';
import { updateGroupInList } from '../store/slices/groupSlice';
import type { User } from '../types';

class SocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;

  /**
   * Initialize socket connection
   */
  initialize(userId: string): Socket {
    this.userId = userId;
    
    this.socket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
      auth: {
        token: localStorage.getItem('token'),
        userId: userId
      },
      transports: ['websocket', 'polling'],
      timeout: 10000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.setupEventListeners();
    
    return this.socket;
  }

  /**
   * Setup socket event listeners
   */
  private setupEventListeners(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      store.dispatch(addUINotification({
        title: 'Connected',
        message: 'Real-time updates enabled',
        type: 'system_alert',
        category: 'system',
        status: 'read',
        priority: 'low',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: true,
        language: 'en'
      }));
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      store.dispatch(addUINotification({
        title: 'Connection Lost',
        message: 'Attempting to reconnect...',
        type: 'system_alert',
        category: 'system',
        status: 'read',
        priority: 'high',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: true,
        language: 'en'
      }));
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      store.dispatch(addUINotification({
        title: 'Reconnected',
        message: 'Real-time updates restored',
        type: 'system_alert',
        category: 'system',
        status: 'read',
        priority: 'normal',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: true,
        language: 'en'
      }));
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection error:', error);
    });

    // Notification events
    this.socket.on('new-notification', (notification) => {
      store.dispatch(addNotification(notification));
      store.dispatch(incrementUnreadCount());
      
      // Show toast notification for urgent/high priority
      if (notification.priority === 'high' || notification.priority === 'urgent') {
        store.dispatch(addUINotification(notification));
      }
    });

    // Group events
    this.socket.on('group-updated', (group) => {
      store.dispatch(updateGroupInList(group));
    });

    this.socket.on('member-joined', (data) => {
      store.dispatch(addUINotification({
        title: 'New Member',
        message: `${data.memberName} joined ${data.groupName}`,
        type: 'member_added',
        category: 'group',
        relatedGroup: data.groupId,
        status: 'unread',
        priority: 'normal',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    this.socket.on('member-left', (data) => {
      store.dispatch(addUINotification({
        title: 'Member Left',
        message: `${data.memberName} left ${data.groupName}`,
        type: 'member_removed',
        category: 'group',
        relatedGroup: data.groupId,
        status: 'unread',
        priority: 'normal',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    // Payment events
    this.socket.on('payment-received', (data) => {
      store.dispatch(addUINotification({
        title: 'Payment Received',
        message: `${data.memberName} paid ₹${data.amount} for ${data.groupName}`,
        type: 'payment_received',
        category: 'payment',
        relatedGroup: data.groupId,
        relatedContribution: data.contributionId,
        status: 'unread',
        priority: 'high',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    this.socket.on('payment-reminder', (data) => {
      store.dispatch(addUINotification({
        title: 'Payment Reminder',
        message: `Your contribution of ₹${data.amount} for ${data.groupName} is due`,
        type: 'payment_reminder',
        category: 'payment',
        relatedGroup: data.groupId,
        relatedContribution: data.contributionId,
        status: 'unread',
        priority: 'high',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    // Payout events
    this.socket.on('payout-initiated', (data) => {
      store.dispatch(addUINotification({
        title: 'Payout Initiated',
        message: `Payout of ₹${data.amount} initiated for ${data.winnerName} in ${data.groupName}`,
        type: 'payout_due',
        category: 'payment',
        relatedGroup: data.groupId,
        relatedPayout: data.payoutId,
        status: 'unread',
        priority: 'high',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    this.socket.on('payout-completed', (data) => {
      store.dispatch(addUINotification({
        title: 'Payout Completed',
        message: `Payout of ₹${data.amount} completed for ${data.winnerName} in ${data.groupName}`,
        type: 'payout_received',
        category: 'payment',
        relatedGroup: data.groupId,
        relatedPayout: data.payoutId,
        status: 'unread',
        priority: 'high',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    // Chat events
    this.socket.on('new-message', (message) => {
      // Handle new chat messages
      store.dispatch(addUINotification({
        title: 'New Message',
        message: `${message.senderName}: ${message.content.substring(0, 50)}...`,
        type: 'group_update',
        category: 'group',
        relatedGroup: message.groupId,
        status: 'unread',
        priority: 'low',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    // Security events
    this.socket.on('security-alert', (data) => {
      store.dispatch(addUINotification({
        title: 'Security Alert',
        message: data.message,
        type: 'security_alert',
        category: 'security',
        status: 'unread',
        priority: 'urgent',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: false,
        language: 'en'
      }));
    });

    // Error events
    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
      store.dispatch(addUINotification({
        title: 'Connection Error',
        message: 'An error occurred with real-time updates',
        type: 'system_alert',
        category: 'system',
        status: 'read',
        priority: 'normal',
        channels: { inApp: { enabled: true, delivered: true } },
        scheduledFor: new Date().toISOString(),
        isRead: true,
        language: 'en'
      }));
    });
  }

  /**
   * Join user room for personal notifications
   */
  joinUserRoom(userId: string): void {
    if (this.socket) {
      this.socket.emit('join-user-room', userId);
    }
  }

  /**
   * Join group room for group-specific events
   */
  joinGroupRoom(groupId: string): void {
    if (this.socket) {
      this.socket.emit('join-group', groupId);
    }
  }

  /**
   * Leave group room
   */
  leaveGroupRoom(groupId: string): void {
    if (this.socket) {
      this.socket.emit('leave-group', groupId);
    }
  }

  /**
   * Send message to group chat
   */
  sendGroupMessage(groupId: string, content: string, type: string = 'text'): void {
    if (this.socket) {
      this.socket.emit('send-message', {
        groupId,
        content,
        messageType: type,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Send typing indicator
   */
  sendTypingIndicator(groupId: string, isTyping: boolean): void {
    if (this.socket) {
      this.socket.emit('typing', { groupId, isTyping });
    }
  }

  /**
   * Send notification to specific user
   */
  sendNotificationToUser(userId: string, notification: any): void {
    if (this.socket) {
      this.socket.emit('send-notification', {
        userId,
        ...notification
      });
    }
  }

  /**
   * Update user presence status
   */
  updatePresenceStatus(status: 'online' | 'away' | 'busy' | 'offline'): void {
    if (this.socket) {
      this.socket.emit('presence-update', {
        userId: this.userId,
        status,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Get socket ID
   */
  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  /**
   * Disconnect socket
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.userId = null;
    }
  }

  /**
   * Reconnect socket
   */
  reconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket.connect();
    }
  }
}

// Create singleton instance
export const socketService = new SocketService();

// Initialize socket function for external use
export const initializeSocket = (userId: string): Socket | null => {
  try {
    const socket = socketService.initialize(userId);
    socketService.joinUserRoom(userId);
    return socket;
  } catch (error) {
    console.error('Failed to initialize socket:', error);
    return null;
  }
};

export default socketService;