import type { UserMessageInfo, UserMessageStatus } from '@services';

export type OnMessageActionHandler =
  | ((messageId: string, status: Partial<UserMessageStatus>) => void)
  | null;

export type OnMessageEditedHandler =
  | ((messageId: string, text: string, status: Partial<UserMessageStatus>) => void)
  | null;

export type OnMessageReceivedHandler = ((messageInfo: UserMessageInfo) => void) | null;
export type OnMessageDeletedHandler = ((messageId: string) => void) | null;
