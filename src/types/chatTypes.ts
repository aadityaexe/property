// Chat Module TypeScript types

export interface Conversation {
  id: string;
  conversationId: string;
  participants: ConversationParticipant[];
  type: 'direct' | 'group';
  title?: string;
  description?: string;
  profileImage?: string;
  lastMessage?: Message;
  lastMessageDate?: string;
  createdDate: string;
  updatedDate: string;
  isArchived: boolean;
  muteNotifications: boolean;
  unreadCount: number;
  pinnedMessage?: string;
  settings?: ConversationSettings;
}

export interface ConversationParticipant {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  profileImage?: string;
  role: 'admin' | 'member';
  joinedDate: string;
  lastSeenDate?: string;
  isMuted: boolean;
}

export interface ConversationSettings {
  allowEditing: boolean;
  allowDeleteMessage: boolean;
  allowForwarding: boolean;
  retentionDays?: number;
  encryptionEnabled: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderImage?: string;
  messageType: MessageType;
  content: string;
  attachments: MessageAttachment[];
  reactions: MessageReaction[];
  replyTo?: string;
  editedDate?: string;
  deletedDate?: string;
  readBy: string[];
  status: MessageStatus;
  createdDate: string;
  updatedDate?: string;
  metadata?: Record<string, any>;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'link' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  thumbnail?: string;
  uploadDate: string;
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  userName: string;
  emoji: string;
  createdDate: string;
}

export interface ChatNotification {
  id: string;
  userId: string;
  conversationId: string;
  messageId?: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdDate: string;
}

export type NotificationType = 'new_message' | 'message_reaction' | 'mention' | 'user_joined' | 'user_left' | 'group_created' | 'settings_changed';

export interface UserStatus {
  userId: string;
  status: OnlineStatus;
  lastActiveDate?: string;
  currentConversation?: string;
  device?: string;
}

export type OnlineStatus = 'online' | 'offline' | 'away' | 'do_not_disturb';

export interface BlockedUser {
  id: string;
  userId: string;
  blockedUserId: string;
  blockedUserName: string;
  blockedUserEmail: string;
  blockDate: string;
  reason?: string;
}

export interface ChatSearch {
  id: string;
  userId: string;
  searchQuery: string;
  results: SearchResult[];
  searchDate: string;
}

export interface SearchResult {
  id: string;
  type: 'conversation' | 'message' | 'user';
  title: string;
  snippet?: string;
  metadata?: Record<string, any>;
}

export interface VoiceCall {
  id: string;
  callId: string;
  initiatorId: string;
  receiverId: string;
  conversationId: string;
  startTime: string;
  endTime?: string;
  duration?: number; // in seconds
  status: CallStatus;
  callType: 'voice' | 'video';
  recordingUrl?: string;
  missedCall: boolean;
}

export type CallStatus = 'ringing' | 'active' | 'ended' | 'failed' | 'declined';

export interface VideoCall extends VoiceCall {
  screenShareData?: {
    sharedBy: string;
    startTime: string;
    endTime?: string;
  };
}

export interface ChatStats {
  totalConversations: number;
  totalMessages: number;
  activeUsers: number;
  averageResponseTime: number;
  totalAttachmentSize: number;
  voiceCallsDuration: number;
  videoCallsDuration: number;
}

export interface ChatTemplate {
  id: string;
  name: string;
  content: string;
  variables: string[];
  category: string;
  createdBy: string;
  createdDate: string;
}

export interface MessagePin {
  id: string;
  messageId: string;
  conversationId: string;
  pinnedBy: string;
  pinnedDate: string;
  expiryDate?: string;
}

export interface ChatReportIssue {
  id: string;
  conversationId: string;
  messageId?: string;
  reportedBy: string;
  reportReason: ReportReason;
  description?: string;
  reportDate: string;
  status: ReportStatus;
  handledBy?: string;
  action?: string;
}

export type ReportReason = 'spam' | 'harassment' | 'abuse' | 'inappropriate' | 'fraud' | 'other';
export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed';
