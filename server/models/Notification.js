const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  // Basic Information
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Notification Content
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  
  // Notification Type & Category
  type: {
    type: String,
    enum: [
      'payment_reminder',
      'payment_received',
      'payout_due',
      'payout_received',
      'group_invitation',
      'member_added',
      'member_removed',
      'group_update',
      'system_alert',
      'dispute_update',
      'kyc_reminder',
      'security_alert',
      'achievement',
      'referral_reward'
    ],
    required: true
  },
  category: {
    type: String,
    enum: ['payment', 'group', 'system', 'security', 'achievement'],
    required: true
  },
  
  // Related Entities
  relatedGroup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  },
  relatedContribution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contribution'
  },
  relatedPayout: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payout'
  },
  
  // Action & Navigation
  action: {
    type: {
      type: String,
      enum: ['navigate', 'open_url', 'call_function', 'dismiss']
    },
    target: String, // URL, screen name, or function name
    data: mongoose.Schema.Types.Mixed // Additional data for the action
  },
  
  // Status & Priority
  status: {
    type: String,
    enum: ['unread', 'read', 'archived', 'deleted'],
    default: 'unread'
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  
  // Delivery Channels
  channels: {
    inApp: {
      enabled: {
        type: Boolean,
        default: true
      },
      delivered: {
        type: Boolean,
        default: false
      },
      deliveredAt: Date
    },
    email: {
      enabled: {
        type: Boolean,
        default: false
      },
      delivered: {
        type: Boolean,
        default: false
      },
      deliveredAt: Date,
      emailAddress: String,
      bounced: {
        type: Boolean,
        default: false
      }
    },
    sms: {
      enabled: {
        type: Boolean,
        default: false
      },
      delivered: {
        type: Boolean,
        default: false
      },
      deliveredAt: Date,
      phoneNumber: String,
      bounced: {
        type: Boolean,
        default: false
      }
    },
    push: {
      enabled: {
        type: Boolean,
        default: false
      },
      delivered: {
        type: Boolean,
        default: false
      },
      deliveredAt: Date,
      deviceTokens: [String],
      failed: {
        type: Boolean,
        default: false
      }
    }
  },
  
  // Timing & Scheduling
  scheduledFor: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date,
  
  // User Interaction
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  clickedAt: Date,
  clickedAction: String,
  
  // Template & Localization
  templateId: String,
  templateVariables: mongoose.Schema.Types.Mixed,
  language: {
    type: String,
    default: 'en'
  },
  
  // Batch & Analytics
  batchId: String,
  campaignId: String,
  source: {
    type: String,
    enum: ['user_action', 'system', 'scheduled', 'batch'],
    default: 'user_action'
  },
  
  // Retry & Error Handling
  retryCount: {
    type: Number,
    default: 0
  },
  maxRetries: {
    type: Number,
    default: 3
  },
  lastRetryAt: Date,
  errorMessage: String,
  
  // User Preferences
  userPreference: {
    category: {
      type: String,
      enum: ['payment', 'group', 'system', 'security', 'achievement']
    },
    channel: {
      type: String,
      enum: ['in_app', 'email', 'sms', 'push']
    },
    enabled: {
      type: Boolean,
      default: true
    }
  },
  
  // Metadata
  metadata: mongoose.Schema.Types.Mixed,
  
  // Audit Trail
  auditLog: [{
    action: {
      type: String,
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String,
    oldValues: mongoose.Schema.Types.Mixed,
    newValues: mongoose.Schema.Types.Mixed
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for is expired
notificationSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Virtual for should be sent
notificationSchema.virtual('shouldBeSent').get(function() {
  return this.scheduledFor <= new Date() && !this.isExpired;
});

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  // Set default expiry based on type
  if (!this.expiresAt) {
    const now = new Date();
    switch (this.type) {
      case 'payment_reminder':
        this.expiresAt = new Date(now.getTime() + (3 * 24 * 60 * 60 * 1000)); // 3 days
        break;
      case 'security_alert':
        this.expiresAt = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days
        break;
      case 'kyc_reminder':
        this.expiresAt = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 days
        break;
      default:
        this.expiresAt = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 days
    }
  }
  
  next();
});

// Method to mark as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.status = 'read';
  this.readAt = new Date();
  
  // Update channel delivery status
  if (this.channels.inApp.enabled) {
    this.channels.inApp.delivered = true;
    this.channels.inApp.deliveredAt = this.readAt;
  }
  
  // Add audit log
  this.auditLog.push({
    action: 'notification_read',
    details: 'Notification marked as read'
  });
  
  return this.save();
};

// Method to mark as clicked
notificationSchema.methods.markAsClicked = function(action = null) {
  this.clickedAt = new Date();
  this.clickedAction = action;
  
  // Add audit log
  this.auditLog.push({
    action: 'notification_clicked',
    details: 'Notification clicked',
    newValues: { clickedAt: this.clickedAt, clickedAction: action }
  });
  
  return this.save();
};

// Method to archive
notificationSchema.methods.archive = function() {
  this.status = 'archived';
  
  // Add audit log
  this.auditLog.push({
    action: 'notification_archived',
    details: 'Notification archived'
  });
  
  return this.save();
};

// Method to delete
notificationSchema.methods.delete = function() {
  this.status = 'deleted';
  this.isRead = true;
  
  // Add audit log
  this.auditLog.push({
    action: 'notification_deleted',
    details: 'Notification deleted'
  });
  
  return this.save();
};

// Method to retry delivery
notificationSchema.methods.retryDelivery = function() {
  if (this.retryCount >= this.maxRetries) {
    throw new Error('Maximum retry attempts reached');
  }
  
  this.retryCount += 1;
  this.lastRetryAt = new Date();
  this.scheduledFor = new Date(Date.now() + (this.retryCount * 5 * 60 * 1000)); // Exponential backoff
  
  // Add audit log
  this.auditLog.push({
    action: 'notification_retry',
    details: `Retry attempt ${this.retryCount}`,
    newValues: { retryCount: this.retryCount, scheduledFor: this.scheduledFor }
  });
  
  return this.save();
};

// Method to mark delivery status
notificationSchema.methods.markDeliveryStatus = function(channel, status, error = null) {
  const channelConfig = this.channels[channel];
  if (!channelConfig) {
    throw new Error(`Channel ${channel} not configured`);
  }
  
  channelConfig.delivered = status === 'delivered';
  channelConfig.deliveredAt = new Date();
  
  if (error) {
    channelConfig.bounced = true;
    this.errorMessage = error;
  }
  
  // Add audit log
  this.auditLog.push({
    action: 'delivery_status_updated',
    details: `Delivery status updated for ${channel}: ${status}`,
    newValues: { [`channels.${channel}.delivered`]: status }
  });
  
  return this.save();
});

// Static method to create payment reminder
notificationSchema.statics.createPaymentReminder = function(recipientId, groupId, contributionId, amount, dueDate) {
  return this.create({
    recipient: recipientId,
    relatedGroup: groupId,
    relatedContribution: contributionId,
    type: 'payment_reminder',
    category: 'payment',
    title: 'Payment Reminder',
    message: `Your contribution of ₹${amount} is due on ${dueDate.toLocaleDateString()}`,
    action: {
      type: 'navigate',
      target: `/groups/${groupId}/contributions/${contributionId}/pay`,
      data: { groupId, contributionId }
    },
    priority: 'high'
  });
};

// Static method to create payout notification
notificationSchema.statics.createPayoutNotification = function(recipientId, groupId, payoutId, amount, winnerName) {
  return this.create({
    recipient: recipientId,
    relatedGroup: groupId,
    relatedPayout: payoutId,
    type: 'payout_received',
    category: 'payment',
    title: 'Payout Received',
    message: `Congratulations! You have received ₹${amount} as payout from ${winnerName}'s group`,
    action: {
      type: 'navigate',
      target: `/groups/${groupId}/payouts/${payoutId}`,
      data: { groupId, payoutId }
    },
    priority: 'high'
  });
};

// Static method to create group invitation
notificationSchema.statics.createGroupInvitation = function(recipientId, senderId, groupId, groupName, inviteCode) {
  return this.create({
    recipient: recipientId,
    sender: senderId,
    relatedGroup: groupId,
    type: 'group_invitation',
    category: 'group',
    title: 'Group Invitation',
    message: `You have been invited to join the chit fund group "${groupName}"`,
    action: {
      type: 'navigate',
      target: `/groups/${groupId}/invite/${inviteCode}`,
      data: { groupId, inviteCode }
    },
    priority: 'normal'
  });
};

// Static method to find unread notifications
notificationSchema.statics.findUnread = function(userId, limit = 20) {
  return this.find({
    recipient: userId,
    status: { $in: ['unread', 'read'] },
    isExpired: { $ne: true },
    scheduledFor: { $lte: new Date() }
  })
  .populate('sender', 'firstName lastName')
  .populate('relatedGroup', 'name')
  .sort({ priority: -1, createdAt: -1 })
  .limit(limit);
};

// Static method to find by category
notificationSchema.statics.findByCategory = function(userId, category, limit = 50) {
  return this.find({
    recipient: userId,
    category: category,
    status: { $nin: ['deleted'] }
  })
  .populate('sender', 'firstName lastName')
  .populate('relatedGroup', 'name')
  .sort({ createdAt: -1 })
  .limit(limit);
};

// Static method to mark all as read
notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { recipient: userId, status: 'unread' },
    { 
      $set: { 
        isRead: true, 
        status: 'read', 
        readAt: new Date() 
      }
    }
  );
};

// Static method to get notification statistics
notificationSchema.statics.getStatistics = function(userId) {
  return this.aggregate([
    { $match: { recipient: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        unread: { $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] } },
        byCategory: {
          $push: '$category'
        }
      }
    },
    {
      $project: {
        _id: 0,
        total: 1,
        unread: 1,
        categoryBreakdown: {
          $reduce: {
            input: '$byCategory',
            initialValue: {},
            in: {
              $mergeObjects: [
                '$$value',
                {
                  $arrayToObject: [
                    [{
                      k: '$$this',
                      v: {
                        $add: [
                          { $ifNull: [{ $getField: { field: '$$this', input: '$$value' } }, 0] },
                          1
                        ]
                      }
                    }]
                  ]
                }
              ]
            }
          }
        }
      }
    }
  ]);
};

// Indexes for performance
notificationSchema.index({ recipient: 1, status: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1 });
notificationSchema.index({ recipient: 1, category: 1, priority: -1 });
notificationSchema.index({ scheduledFor: 1, expiresAt: 1 });
notificationSchema.index({ status: 1, isRead: 1 });
notificationSchema.index({ relatedGroup: 1 });
notificationSchema.index({ batchId: 1 });

module.exports = mongoose.model('Notification', notificationSchema);