// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  profilePicture?: string;
  trustScore: number;
  totalGroupsJoined: number;
  activeGroupsCount: number;
  totalAmountContributed: number;
  totalAmountReceived: number;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  preferences: UserPreferences;
  badges: Badge[];
  referredBy?: string;
  referralCode?: string;
  referralsCount: number;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  language: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  currency: string;
}

export interface Badge {
  name: string;
  description: string;
  earnedDate: string;
  icon: string;
}

// Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  referralCode?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// Group Types
export interface Group {
  id: string;
  name: string;
  description?: string;
  totalAmount: number;
  contributionAmount: number;
  duration: number;
  numberOfMembers: number;
  payoutSchedule: 'weekly' | 'monthly' | 'bi-weekly';
  groupType: 'private' | 'invite-only' | 'public';
  status: 'active' | 'completed' | 'cancelled' | 'pending';
  admin: string | User;
  members: GroupMember[];
  currentCycle: number;
  startDate: string;
  endDate?: string;
  nextPaymentDate: string;
  nextPayoutDate?: string;
  rules: GroupRules;
  chatEnabled: boolean;
  whatsappGroupLink?: string;
  payoutHistory: Payout[];
  statistics: GroupStatistics;
  isKYCVerified: boolean;
  complianceStatus: 'compliant' | 'non-compliant' | 'under-review';
  inviteCode?: string;
  inviteExpiryDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupMember {
  user: User;
  joinedDate: string;
  isActive: boolean;
  attendanceScore: number;
}

export interface GroupRules {
  latePaymentFine: number;
  gracePeriod: number;
  minimumAttendanceRequired: number;
  biddingEnabled: boolean;
  needBasedPayout: boolean;
  majorityVoteRequired: boolean;
}

export interface GroupStatistics {
  totalContributionsReceived: number;
  totalLatePayments: number;
  averageAttendance: number;
  memberTurnoverRate: number;
}

export interface CreateGroupData {
  name: string;
  description?: string;
  totalAmount: number;
  contributionAmount: number;
  duration: number;
  payoutSchedule: 'weekly' | 'monthly' | 'bi-weekly';
  groupType: 'private' | 'invite-only';
  rules: GroupRules;
}

// Contribution Types
export interface Contribution {
  id: string;
  group: string | Group;
  member: string | User;
  amount: number;
  cycle: number;
  status: 'pending' | 'paid' | 'late' | 'missed' | 'refunded';
  dueDate: string;
  paidDate?: string;
  paymentMethod: 'upi' | 'bank_transfer' | 'cash' | 'cheque' | 'wallet';
  paymentReference?: PaymentReference;
  fineAmount: number;
  totalAmount: number;
  isVerified: boolean;
  verifiedBy?: string | User;
  verifiedAt?: string;
  isLate: boolean;
  lateBy: number;
  dispute?: Dispute;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentReference {
  transactionId?: string;
  utrNumber?: string;
  bankReference?: string;
  screenshotUrl?: string;
}

export interface Dispute {
  isDisputed: boolean;
  disputedBy?: string | User;
  disputedAt?: string;
  reason?: string;
  status?: 'pending' | 'resolved' | 'rejected';
  resolution?: string;
  resolvedBy?: string | User;
  resolvedAt?: string;
}

export interface CreateContributionData {
  groupId: string;
  cycle: number;
  amount: number;
  paymentMethod: string;
  reference?: PaymentReference;
}

// Payout Types
export interface Payout {
  id: string;
  group: string | Group;
  winner: string | User;
  cycle: number;
  amount: number;
  payoutType: 'lottery' | 'bidding' | 'need-based' | 'majority-vote' | 'manual';
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'disputed';
  initiatedBy: string | User;
  initiatedAt: string;
  completedAt?: string;
  paymentMethod?: string;
  paymentReference?: PaymentReference;
  voting?: Voting;
  bidding?: Bidding;
  needAssessment?: NeedAssessment;
  isVerified: boolean;
  verifiedBy?: string | User;
  verifiedAt?: string;
  isConfirmed: boolean;
  confirmedBy?: string | User;
  confirmedAt?: string;
  dispute?: Dispute;
  notes?: Note[];
  createdAt: string;
  updatedAt: string;
}

export interface Voting {
  isRequired: boolean;
  totalVotes: number;
  votesFor: number;
  votesAgainst: number;
  votingDeadline?: string;
  votingResults: Vote[];
}

export interface Vote {
  voter: string | User;
  vote: 'for' | 'against';
  votedAt: string;
  reason?: string;
}

export interface Bidding {
  isEnabled: boolean;
  minimumBid: number;
  biddingDeadline?: string;
  winningBid: number;
  bids: Bid[];
}

export interface Bid {
  bidder: string | User;
  bidAmount: number;
  bidReason?: string;
  submittedAt: string;
}

export interface NeedAssessment {
  urgency: 'low' | 'medium' | 'high' | 'critical';
  reason: string;
  supportingDocuments: string[];
  assessmentScore: number;
  assessedBy?: string | User;
  assessedAt?: string;
}

export interface Note {
  author: string | User;
  content: string;
  createdAt: string;
}

// Notification Types
export interface Notification {
  id: string;
  recipient: string | User;
  sender?: string | User;
  title: string;
  message: string;
  type: NotificationType;
  category: 'payment' | 'group' | 'system' | 'security' | 'achievement';
  relatedGroup?: string | Group;
  relatedContribution?: string | Contribution;
  relatedPayout?: string | Payout;
  action?: NotificationAction;
  status: 'unread' | 'read' | 'archived' | 'deleted';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  channels: NotificationChannels;
  scheduledFor: string;
  expiresAt?: string;
  isRead: boolean;
  readAt?: string;
  clickedAt?: string;
  clickedAction?: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = 
  | 'payment_reminder'
  | 'payment_received'
  | 'payout_due'
  | 'payout_received'
  | 'group_invitation'
  | 'member_added'
  | 'member_removed'
  | 'group_update'
  | 'system_alert'
  | 'dispute_update'
  | 'kyc_reminder'
  | 'security_alert'
  | 'achievement'
  | 'referral_reward';

export interface NotificationAction {
  type: 'navigate' | 'open_url' | 'call_function' | 'dismiss';
  target: string;
  data?: any;
}

export interface NotificationChannels {
  inApp: {
    enabled: boolean;
    delivered: boolean;
    deliveredAt?: string;
  };
  email: {
    enabled: boolean;
    delivered: boolean;
    deliveredAt?: string;
    emailAddress?: string;
    bounced: boolean;
  };
  sms: {
    enabled: boolean;
    delivered: boolean;
    deliveredAt?: string;
    phoneNumber?: string;
    bounced: boolean;
  };
  push: {
    enabled: boolean;
    delivered: boolean;
    deliveredAt?: string;
    deviceTokens: string[];
    failed: boolean;
  };
}

// Chat Types
export interface ChatMessage {
  id: string;
  group: string | Group;
  sender: string | User;
  content: string;
  messageType: 'text' | 'image' | 'file' | 'voice' | 'system';
  attachments?: Attachment[];
  status: 'sent' | 'delivered' | 'read' | 'failed';
  replyTo?: string | ChatMessage;
  forwardedFrom?: string | ChatMessage;
  reactions: Reaction[];
  mentions: Mention[];
  isEdited: boolean;
  editedAt?: string;
  editHistory: EditHistory[];
  isDeleted: boolean;
  deletedAt?: string;
  readBy: ReadReceipt[];
  systemMessage?: SystemMessage;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isPinned: boolean;
  pinnedBy?: string | User;
  pinnedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  type: 'image' | 'document' | 'audio' | 'video';
  url: string;
  filename?: string;
  size?: number;
  mimeType?: string;
}

export interface Reaction {
  user: string | User;
  emoji: string;
  createdAt: string;
}

export interface Mention {
  user: string | User;
  notified: boolean;
}

export interface EditHistory {
  content: string;
  editedAt: string;
  editedBy: string | User;
}

export interface ReadReceipt {
  user: string | User;
  readAt: string;
}

export interface SystemMessage {
  type: string;
  data: any;
  isAutoGenerated: boolean;
}

// UI State Types
export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  loading: {
    global: boolean;
    components: Record<string, boolean>;
  };
  modals: Record<string, boolean>;
  notifications: Notification[];
  language: string;
  breadcrumbs: Breadcrumb[];
}

export interface Breadcrumb {
  label: string;
  path?: string;
}

// API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Filter and Sort Types
export interface FilterOptions {
  status?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface SortOptions {
  field: string;
  direction: 'asc' | 'desc';
}

// Form Types
export interface FormState {
  values: Record<string, any>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  isSubmitting: boolean;
  isValid: boolean;
}

// Socket Types
export interface SocketEvent {
  type: string;
  payload: any;
  timestamp: string;
}

export interface SocketConnection {
  connected: boolean;
  userId?: string;
  groupId?: string;
}