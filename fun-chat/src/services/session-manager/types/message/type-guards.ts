import { RequestType } from '../../../../constants/index.ts';
import { hasOwnKeys } from '../../../../utils/type-guards.ts';
import type {
  MessageActionResponse,
  MessageActionResponseStatus,
  // MessageDeleteResponse,
  // MessageEditResponse,
  // MessageReadResponse,
  MessageSendResponse,
  MessagesHistoryResponse,
  UserMessageInfo,
  UserMessageStatus,
} from './message.ts';

const isUserMessageStatus = (v: unknown): v is UserMessageStatus => {
  return (
    hasOwnKeys<keyof UserMessageStatus>(v, 'isDelivered', 'isReaded', 'isEdited') &&
    Object.values(v).every((value) => typeof value === 'boolean')
  );
};

const isUserMessageInfo = (v: unknown): v is UserMessageInfo => {
  return (
    hasOwnKeys<keyof UserMessageInfo>(v, 'from', 'datetime', 'status') &&
    isUserMessageStatus(v.status) &&
    typeof v.from === 'string' &&
    typeof v.datetime === 'number'
  );
};

export const isMessageSendResponse = (v: unknown): v is MessageSendResponse => {
  return (
    hasOwnKeys(v, 'type', 'payload') &&
    v.type === RequestType.MessageSend &&
    hasOwnKeys(v.payload, 'message') &&
    isUserMessageInfo(v.payload.message)
  );
};

export const isMessagesHistoryResponse = (v: unknown): v is MessagesHistoryResponse => {
  return (
    hasOwnKeys(v, 'type', 'payload') &&
    v.type === RequestType.MessageFromUser &&
    hasOwnKeys(v.payload, 'messages') &&
    Array.isArray(v.payload.messages) &&
    (v.payload.messages.length === 0 || isUserMessageInfo(v.payload.messages[0]))
  );
};

export const isMessageActionResponse = <K extends MessageActionResponseStatus>(
  v: unknown,
  status: K
): v is MessageActionResponse<K> => {
  return (
    hasOwnKeys(v, 'type', 'payload') &&
    ((v.type === RequestType.MessageRead && status === 'isReaded') ||
      (v.type === RequestType.MessageDelete && status === 'isDeleted') ||
      (v.type === RequestType.MessageDelivered && status === 'isDelivered') ||
      (v.type === RequestType.MessageEdit && status === 'isEdited')) &&
    hasOwnKeys(v.payload, 'message') &&
    hasOwnKeys(v.payload.message, 'id', 'status') &&
    hasOwnKeys(v.payload.message.status, status) &&
    typeof v.payload.message.id === 'string' &&
    typeof v.payload.message.status[status] === 'boolean'
  );
};

// export const isMessageReadResponse = (v: unknown): v is MessageReadResponse => {
//   return isMessageActionResponse(v, 'isReaded');
// };

// export const isMessageDeleteResponse = (v: unknown): v is MessageDeleteResponse => {
//   return isMessageActionResponse(v, 'isDeleted');
// };

// export const isMessageEditResponse = (v: unknown): v is MessageEditResponse => {
//   return isMessageActionResponse(v, 'isEdited') && typeof v.payload.message.text === 'string';
// };
