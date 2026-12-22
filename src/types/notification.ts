export type NotificationKind = 'interest' | 'interest_accepted' | 'message' | 'photo_request' | 'photo_approved' | 'recommendation';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}
