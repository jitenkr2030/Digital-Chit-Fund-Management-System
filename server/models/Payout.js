const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  // Basic Information
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true
  },
  winner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cycle: {
    type: Number,
    required: true,
    min: 1
  },
  
  // Payout Details
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  payoutType: {
    type: String,
    enum: ['lottery', 'bidding', 'need-based', 'majority-vote', 'manual'],
    required: true
  },
  
  // Payout Process
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'cancelled', 'disputed'],
    default: 'pending'
  },
  initiatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  initiatedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  
  // Payment Information
  paymentMethod: {
    type: String,
    enum: ['upi', 'bank_transfer', 'cash', 'cheque', 'wallet', 'mixed']
  },
  paymentReference: {
    transactionId: String,
    utrNumber: String,
    bankReference: String,
    accountNumber: String, // encrypted
    ifscCode: String,
    screenshotUrl: String
  },
  
  // Voting & Bidding (if applicable)
  voting: {
    isRequired: {
      type: Boolean,
      default: false
    },
    totalVotes: {
      type: Number,
      default: 0
    },
    votesFor: {
      type: Number,
      default: 0
    },
    votesAgainst: {
      type: Number,
      default: 0
    },
    votingDeadline: Date,
    votingResults: [{
      voter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      vote: {
        type: String,
        enum: ['for', 'against']
      },
      votedAt: {
        type: Date,
        default: Date.now
      },
      reason: String
    }]
  },
  
  bidding: {
    isEnabled: {
      type: Boolean,
      default: false
    },
    minimumBid: {
      type: Number,
      default: 0
    },
    biddingDeadline: Date,
    winningBid: {
      type: Number,
      default: 0
    },
    bids: [{
      bidder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      bidAmount: {
        type: Number,
        required: true
      },
      bidReason: String,
      submittedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  
  // Need Assessment (for need-based payout)
  needAssessment: {
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    reason: {
      type: String,
      required: function() {
        return this.payoutType === 'need-based';
      }
    },
    supportingDocuments: [String],
    assessmentScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 5
    },
    assessedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assessedAt: Date
  },
  
  // Verification & Confirmation
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  verificationNotes: String,
  
  isConfirmed: {
    type: Boolean,
    default: false
  },
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  confirmedAt: Date,
  
  // Dispute Resolution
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
      enum: ['pending', 'under-review', 'resolved', 'rejected']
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
  }],
  
  // Notes & Comments
  notes: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for days since initiation
payoutSchema.virtual('daysSinceInitiation').get(function() {
  if (!this.initiatedAt) return 0;
  
  const now = new Date();
  const initiatedAt = new Date(this.initiatedAt);
  const diffTime = now - initiatedAt;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
});

// Virtual for payout percentage of total group amount
payoutSchema.virtual('payoutPercentage').get(function() {
  if (!this.group) return 0;
  
  return (this.amount / this.group.totalAmount * 100).toFixed(2);
});

// Pre-save middleware
payoutSchema.pre('save', function(next) {
  // Calculate voting results
  if (this.voting && this.voting.votingResults.length > 0) {
    this.voting.totalVotes = this.voting.votingResults.length;
    this.voting.votesFor = this.voting.votingResults.filter(v => v.vote === 'for').length;
    this.voting.votesAgainst = this.voting.votingResults.filter(v => v.vote === 'against').length;
  }
  
  // Find winning bid
  if (this.bidding && this.bidding.bids.length > 0) {
    const sortedBids = this.bidding.bids.sort((a, b) => b.bidAmount - a.bidAmount);
    this.bidding.winningBid = sortedBids[0]?.bidAmount || 0;
  }
  
  // Auto-complete if all conditions are met
  if (this.status === 'pending') {
    let canComplete = true;
    
    // Check if verification is required and completed
    if (this.isVerified && this.verifiedBy) {
      // Check if confirmation is required and completed
      if (this.isConfirmed && this.confirmedBy) {
        // Check if voting is required and passed
        if (this.voting.isRequired) {
          const requiredVotes = Math.ceil(this.group.numberOfMembers * 0.6); // 60% majority
          canComplete = this.voting.votesFor >= requiredVotes;
        }
        
        // Check if bidding is completed
        if (this.bidding.isEnabled && !this.bidding.biddingDeadline) {
          canComplete = new Date() > this.bidding.biddingDeadline;
        }
      }
    }
    
    if (canComplete) {
      this.status = 'completed';
      this.completedAt = new Date();
    }
  }
  
  next();
});

// Method to initiate payout
payoutSchema.methods.initiate = function(initiatedBy, payoutData) {
  this.initiatedBy = initiatedBy;
  this.initiatedAt = new Date();
  this.paymentMethod = payoutData.paymentMethod;
  this.paymentReference = payoutData.reference;
  
  // Add audit log
  this.auditLog.push({
    action: 'payout_initiated',
    performedBy: initiatedBy,
    details: 'Payout process initiated',
    newValues: {
      initiatedAt: this.initiatedAt,
      paymentMethod: this.paymentMethod
    }
  });
  
  return this.save();
};

// Method to add vote
payoutSchema.methods.addVote = function(voterId, vote, reason) {
  if (!this.voting.isRequired) {
    throw new Error('Voting is not required for this payout');
  }
  
  // Check if user already voted
  const existingVote = this.voting.votingResults.find(v => 
    v.voter.toString() === voterId.toString()
  );
  
  if (existingVote) {
    existingVote.vote = vote;
    existingVote.reason = reason;
    existingVote.votedAt = new Date();
  } else {
    this.voting.votingResults.push({
      voter: voterId,
      vote: vote,
      reason: reason,
      votedAt: new Date()
    });
  }
  
  // Add audit log
  this.auditLog.push({
    action: 'vote_added',
    performedBy: voterId,
    details: `Vote ${vote} added`,
    newValues: { vote: vote, reason: reason }
  });
  
  return this.save();
};

// Method to submit bid
payoutSchema.methods.submitBid = function(bidderId, bidAmount, reason) {
  if (!this.bidding.isEnabled) {
    throw new Error('Bidding is not enabled for this payout');
  }
  
  if (new Date() > this.bidding.biddingDeadline) {
    throw new Error('Bidding deadline has passed');
  }
  
  // Check if user already submitted a bid
  const existingBid = this.bidding.bids.find(b => 
    b.bidder.toString() === bidderId.toString()
  );
  
  if (existingBid) {
    existingBid.bidAmount = bidAmount;
    existingBid.bidReason = reason;
    existingBid.submittedAt = new Date();
  } else {
    this.bidding.bids.push({
      bidder: bidderId,
      bidAmount: bidAmount,
      bidReason: reason,
      submittedAt: new Date()
    });
  }
  
  // Add audit log
  this.auditLog.push({
    action: 'bid_submitted',
    performedBy: bidderId,
    details: `Bid of ${bidAmount} submitted`,
    newValues: { bidAmount: bidAmount, reason: reason }
  });
  
  return this.save();
};

// Method to verify payout
payoutSchema.methods.verify = function(verifiedBy, notes) {
  this.isVerified = true;
  this.verifiedBy = verifiedBy;
  this.verifiedAt = new Date();
  this.verificationNotes = notes;
  
  // Add audit log
  this.auditLog.push({
    action: 'payout_verified',
    performedBy: verifiedBy,
    details: 'Payout verified',
    newValues: { isVerified: true, verifiedAt: this.verifiedAt }
  });
  
  return this.save();
};

// Method to confirm payout
payoutSchema.methods.confirm = function(confirmedBy) {
  this.isConfirmed = true;
  this.confirmedBy = confirmedBy;
  this.confirmedAt = new Date();
  this.status = 'completed';
  this.completedAt = new Date();
  
  // Add audit log
  this.auditLog.push({
    action: 'payout_confirmed',
    performedBy: confirmedBy,
    details: 'Payout confirmed and completed',
    newValues: { isConfirmed: true, status: 'completed' }
  });
  
  return this.save();
};

// Method to dispute payout
payoutSchema.methods.dispute = function(disputedBy, reason) {
  this.dispute = {
    isDisputed: true,
    disputedBy: disputedBy,
    disputedAt: new Date(),
    reason: reason,
    status: 'pending'
  };
  
  this.status = 'disputed';
  
  // Add audit log
  this.auditLog.push({
    action: 'payout_disputed',
    performedBy: disputedBy,
    details: `Payout disputed: ${reason}`
  });
  
  return this.save();
};

// Method to add note
payoutSchema.methods.addNote = function(author, content) {
  this.notes.push({
    author: author,
    content: content,
    createdAt: new Date()
  });
  
  return this.save();
};

// Static method to find by group and cycle
payoutSchema.statics.findByGroupAndCycle = function(groupId, cycle) {
  return this.findOne({ 
    group: groupId, 
    cycle: cycle 
  }).populate('winner initiatedBy verifiedBy confirmedBy', 'firstName lastName email')
    .populate('group', 'name totalAmount');
};

// Static method to find pending payouts
payoutSchema.statics.findPending = function() {
  return this.find({ status: 'pending' })
    .populate('group winner', 'name firstName lastName')
    .sort({ initiatedAt: 1 });
};

// Indexes for performance
payoutSchema.index({ group: 1, cycle: 1 }, { unique: true });
payoutSchema.index({ winner: 1 });
payoutSchema.index({ status: 1 });
payoutSchema.index({ initiatedAt: 1 });
payoutSchema.index({ 'voting.voter': 1 });
payoutSchema.index({ 'bidding.bidder': 1 });

module.exports = mongoose.model('Payout', payoutSchema);