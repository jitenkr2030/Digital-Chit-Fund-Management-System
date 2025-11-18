const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  // Group Basic Information
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  
  // Group Configuration
  totalAmount: {
    type: Number,
    required: true,
    min: 1000
  },
  contributionAmount: {
    type: Number,
    required: true,
    min: 100
  },
  duration: {
    type: Number,
    required: true,
    min: 1,
    max: 60 // months
  },
  numberOfMembers: {
    type: Number,
    required: true,
    min: 2,
    max: 50
  },
  payoutSchedule: {
    type: String,
    required: true,
    enum: ['weekly', 'monthly', 'bi-weekly']
  },
  
  // Group Settings
  groupType: {
    type: String,
    enum: ['private', 'invite-only', 'public'],
    default: 'private'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'pending'],
    default: 'active'
  },
  
  // Membership
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedDate: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    },
    attendanceScore: {
      type: Number,
      default: 10.0,
      min: 0,
      max: 10
    }
  }],
  
  // Payment & Payout Tracking
  currentCycle: {
    type: Number,
    default: 1,
    min: 1
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  nextPaymentDate: {
    type: Date,
    required: true
  },
  nextPayoutDate: {
    type: Date
  },
  
  // Group Rules & Penalties
  rules: {
    latePaymentFine: {
      type: Number,
      default: 0,
      min: 0
    },
    gracePeriod: {
      type: Number,
      default: 2, // days
      min: 0,
      max: 7
    },
    minimumAttendanceRequired: {
      type: Number,
      default: 1,
      min: 1
    },
    biddingEnabled: {
      type: Boolean,
      default: false
    },
    needBasedPayout: {
      type: Boolean,
      default: false
    },
    majorityVoteRequired: {
      type: Boolean,
      default: false
    }
  },
  
  // Communication
  chatEnabled: {
    type: Boolean,
    default: true
  },
  whatsappGroupLink: {
    type: String
  },
  
  // Payout History
  payoutHistory: [{
    cycle: {
      type: Number,
      required: true
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    payoutDate: {
      type: Date,
      default: Date.now
    },
    payoutMethod: {
      type: String,
      enum: ['lottery', 'bidding', 'need-based', 'majority-vote'],
      required: true
    },
    notes: String,
    confirmed: {
      type: Boolean,
      default: false
    },
    confirmationDate: Date,
    confirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Statistics
  statistics: {
    totalContributionsReceived: {
      type: Number,
      default: 0
    },
    totalLatePayments: {
      type: Number,
      default: 0
    },
    averageAttendance: {
      type: Number,
      default: 10.0
    },
    memberTurnoverRate: {
      type: Number,
      default: 0
    }
  },
  
  // Security & Compliance
  isKYCVerified: {
    type: Boolean,
    default: false
  },
  complianceStatus: {
    type: String,
    enum: ['compliant', 'non-compliant', 'under-review'],
    default: 'compliant'
  },
  
  // Audit Trail
  auditLog: [{
    action: {
      type: String,
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String,
    ipAddress: String
  }],
  
  // Invitations & Links
  inviteCode: {
    type: String,
    unique: true,
    sparse: true
  },
  inviteExpiryDate: Date,
  maxInvites: {
    type: Number,
    default: 10
  },
  invitesSent: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for active members count
groupSchema.virtual('activeMembersCount').get(function() {
  return this.members.filter(member => member.isActive).length;
});

// Virtual for next payout amount
groupSchema.virtual('nextPayoutAmount').get(function() {
  return this.contributionAmount * this.numberOfMembers;
});

// Virtual for group completion percentage
groupSchema.virtual('completionPercentage').get(function() {
  return Math.round((this.currentCycle / this.duration) * 100);
});

// Pre-save middleware
groupSchema.pre('save', function(next) {
  // Generate invite code if not exists
  if (!this.inviteCode && this.groupType === 'invite-only') {
    this.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  
  // Calculate end date if not set
  if (this.startDate && !this.endDate) {
    const endDate = new Date(this.startDate);
    if (this.payoutSchedule === 'weekly') {
      endDate.setDate(endDate.getDate() + (this.duration * 7));
    } else if (this.payoutSchedule === 'bi-weekly') {
      endDate.setDate(endDate.getDate() + (this.duration * 14));
    } else {
      endDate.setMonth(endDate.getMonth() + this.duration);
    }
    this.endDate = endDate;
  }
  
  next();
});

// Method to add member
groupSchema.methods.addMember = function(userId) {
  const existingMember = this.members.find(member => 
    member.user.toString() === userId.toString()
  );
  
  if (existingMember) {
    throw new Error('User is already a member of this group');
  }
  
  if (this.members.length >= this.numberOfMembers) {
    throw new Error('Group has reached maximum member capacity');
  }
  
  this.members.push({ user: userId });
  return this.save();
};

// Method to remove member
groupSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(member => 
    member.user.toString() !== userId.toString()
  );
  return this.save();
};

// Method to check if user is member
groupSchema.methods.isMember = function(userId) {
  return this.members.some(member => 
    member.user.toString() === userId.toString()
  );
};

// Method to check if user is admin
groupSchema.methods.isAdmin = function(userId) {
  return this.admin.toString() === userId.toString();
};

// Static method to find groups by user
groupSchema.statics.findByUser = function(userId) {
  return this.find({
    $or: [
      { admin: userId },
      { 'members.user': userId }
    ]
  }).populate('admin', 'firstName lastName email')
    .populate('members.user', 'firstName lastName email trustScore');
};

// Indexes for performance
groupSchema.index({ admin: 1 });
groupSchema.index({ 'members.user': 1 });
groupSchema.index({ status: 1 });
groupSchema.index({ inviteCode: 1 });
groupSchema.index({ startDate: 1 });

module.exports = mongoose.model('Group', groupSchema);