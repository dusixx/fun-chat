import type {
  UserMessageInfo,
  UserMessageStatus,
} from '../../services/session-manager/types/message/message.ts';

export type OnMessageActionHandler =
  | ((messageId: string, status: Partial<UserMessageStatus>) => void)
  | null;

export type OnMessageEditedHandler =
  | ((messageId: string, text: string, status: Partial<UserMessageStatus>) => void)
  | null;

export type OnMessageRecievedHandler = ((messageInfo: UserMessageInfo) => void) | null;

export type OnMessageDeletedHandler = ((messageId: string) => void) | null;
