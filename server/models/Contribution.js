const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema({
  // Basic Information
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true
  },
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Payment Details
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  cycle: {
    type: Number,
    required: true,
    min: 1
  },
  
  // Payment Status
  status: {
    type: String,
    enum: ['pending', 'paid', 'late', 'missed', 'refunded'],
    default: 'pending'
  },
  
  // Payment Timing
  dueDate: {
    type: Date,
    required: true
  },
  paidDate: {
    type: Date
  },
  
  // Payment Method & Reference
  paymentMethod: {
    type: String,
    enum: ['upi', 'bank_transfer', 'cash', 'cheque', 'wallet'],
    required: true
  },
  paymentReference: {
    transactionId: String,
    utrNumber: String,
    bankReference: String,
    screenshotUrl: String
  },
  
  // Penalty & Fine
  fineAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  fineReason: {
    type: String
  },
  totalAmount: {
    type: Number,
    default: 0
  },
  
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  },
  verificationNotes: {
    type: String
  },
  
  // Reminders
  remindersSent: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push', 'in-app']
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Late Payment Tracking
  isLate: {
    type: Boolean,
    default: false
  },
  lateBy: {
    type: Number, // in hours
    default: 0
  },
  gracePeriodExpiry: {
    type: Date
  },
  
  // Dispute & Resolution
  dispute: {
    isDisputed: {
      type: Boolean,
      default: false
    },
    disputedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    disputedAt: Date,
    reason: String,
    status: {
      type: String,
      enum: ['pending', 'resolved', 'rejected']
    },
    resolution: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date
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
    oldValues: mongoose.Schema.Types.Mixed,
    newValues: mongoose.Schema.Types.Mixed
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for days overdue
contributionSchema.virtual('daysOverdue').get(function() {
  if (this.status === 'paid' || !this.dueDate) return 0;
  
  const now = new Date();
  const dueDate = new Date(this.dueDate);
  const diffTime = now - dueDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 ? diffDays : 0;
});

// Virtual for total amount with fine
contributionSchema.virtual('totalAmountWithFine').get(function() {
  return this.amount + this.fineAmount;
});

// Pre-save middleware
contributionSchema.pre('save', function(next) {
  // Calculate total amount
  this.totalAmount = this.amount + this.fineAmount;
  
  // Check if payment is late
  if (this.status !== 'paid' && this.dueDate && new Date() > this.dueDate) {
    this.isLate = true;
    this.lateBy = Math.floor((new Date() - this.dueDate) / (1000 * 60 * 60));
  }
  
  // Set grace period expiry
  if (!this.gracePeriodExpiry && this.dueDate) {
    this.gracePeriodExpiry = new Date(this.dueDate.getTime() + (2 * 24 * 60 * 60 * 1000)); // 2 days
  }
  
  next();
});

// Method to mark as paid
contributionSchema.methods.markAsPaid = function(paymentData, verifiedBy) {
  this.status = 'paid';
  this.paidDate = new Date();
  this.paymentReference = paymentData;
  this.isVerified = !!verifiedBy;
  
  if (verifiedBy) {
    this.verifiedBy = verifiedBy;
    this.verifiedAt = new Date();
  }
  
  // Add audit log
  this.auditLog.push({
    action: 'payment_marked_paid',
    performedBy: verifiedBy || this.member,
    details: 'Payment marked as paid',
    oldValues: { status: this.status },
    newValues: { status: 'paid', paidDate: this.paidDate }
  });
  
  return this.save();
};

// Method to add fine
contributionSchema.methods.addFine = function(fineAmount, reason, addedBy) {
  this.fineAmount += fineAmount;
  this.fineReason = reason;
  
  // Add audit log
  this.auditLog.push({
    action: 'fine_added',
    performedBy: addedBy,
    details: `Fine of ${fineAmount} added`,
    oldValues: { fineAmount: this.fineAmount - fineAmount },
    newValues: { fineAmount: this.fineAmount, fineReason: reason }
  });
  
  return this.save();
};

// Method to send reminder
contributionSchema.methods.sendReminder = function(type, sentBy) {
  this.remindersSent.push({
    type: type,
    sentBy: sentBy,
    sentAt: new Date()
  });
  
  return this.save();
};

// Method to dispute
contributionSchema.methods.dispute = function(reason, disputedBy) {
  this.dispute = {
    isDisputed: true,
    disputedBy: disputedBy,
    disputedAt: new Date(),
    reason: reason,
    status: 'pending'
  };
  
  // Add audit log
  this.auditLog.push({
    action: 'contribution_disputed',
    performedBy: disputedBy,
    details: `Contribution disputed: ${reason}`
  });
  
  return this.save();
};

// Method to resolve dispute
contributionSchema.methods.resolveDispute = function(resolution, resolvedBy) {
  if (this.dispute) {
    this.dispute.status = 'resolved';
    this.dispute.resolution = resolution;
    this.dispute.resolvedBy = resolvedBy;
    this.dispute.resolvedAt = new Date();
  }
  
  // Add audit log
  this.auditLog.push({
    action: 'dispute_resolved',
    performedBy: resolvedBy,
    details: `Dispute resolved: ${resolution}`
  });
  
  return this.save();
};

// Static method to find overdue contributions
contributionSchema.statics.findOverdue = function() {
  return this.find({
    status: { $in: ['pending', 'late'] },
    dueDate: { $lt: new Date() }
  }).populate('group member', 'name firstName lastName');
};

// Static method to find by group and cycle
contributionSchema.statics.findByGroupAndCycle = function(groupId, cycle) {
  return this.find({ 
    group: groupId, 
    cycle: cycle 
  }).populate('member', 'firstName lastName email trustScore');
};

// Indexes for performance
contributionSchema.index({ group: 1, member: 1, cycle: 1 }, { unique: true });
contributionSchema.index({ member: 1, status: 1 });
contributionSchema.index({ dueDate: 1 });
contributionSchema.index({ status: 1, dueDate: 1 });
contributionSchema.index({ group: 1, cycle: 1 });

module.exports = mongoose.model('Contribution', contributionSchema);