export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface ChatMessage {
  id: string;
  conversationId: string;
  text: string;
  sentAt: string;
  outgoing: boolean;
  status: MessageStatus;
}

export interface Conversation {
  id: string;
  profileId: string;
  name: string;
  photoUrl: string | null;
  verified: boolean;
  online: boolean;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}
