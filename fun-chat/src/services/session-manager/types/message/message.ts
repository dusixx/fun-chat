import type { RequestType } from '../../utils/index.ts';

export type UserMessage = {
  to: string;
  text: string;
};

export type UserMessageStatus = {
  isDelivered: boolean;
  isReaded: boolean;
  isEdited: boolean;
};

export type UserMessageInfo = UserMessage & {
  id: string;
  from: string;
  datetime: number;
  status: UserMessageStatus;
};

export type MessageSendRequest = {
  id: string;
  type: RequestType.MessageSend;
  payload: {
    message: UserMessage;
  };
};

export type MessageSendResponse = {
  id: string | null;
  type: RequestType.MessageSend;
  payload: {
    message: UserMessageInfo;
  };
};

//
// History
//

export type MessagesHistoryRequest = {
  id: string;
  type: RequestType.MessageFromUser;
  payload: {
    user: {
      login: string;
    };
  };
};

export type MessagesHistoryResponse = {
  id: string;
  type: RequestType.MessageFromUser;
  payload: {
    messages: UserMessageInfo[];
  };
};

//
// Action
//

type MessageActionRequest = {
  id: string;
  type: unknown;
  payload: {
    message: {
      text?: string;
      id: string;
    };
  };
};

export type MessageReadRequest = MessageActionRequest & {
  type: RequestType.MessageRead;
};

export type MessageDeleteRequest = MessageActionRequest & {
  type: RequestType.MessageDelete;
};

export type MessageEditRequest = MessageActionRequest & {
  type: RequestType.MessageEdit;
};

export type MessageActionResponseStatus = keyof UserMessageStatus | 'isDeleted';

export type MessageActionResponse<K extends MessageActionResponseStatus> = {
  id: string | null;
  type: unknown;
  payload: {
    message: {
      id: string;
      text?: string;
      status: {
        [key in K]: boolean;
      };
    };
  };
};

export type MessageReadResponse = MessageActionResponse<'isReaded'> & {
  id: string;
  type: RequestType.MessageRead;
};

export type MessageDeleteResponse = MessageActionResponse<'isDeleted'> & {
  id: string;
  type: RequestType.MessageRead;
};

export type MessageEditResponse = MessageActionResponse<'isEdited'> & {
  id: string;
  type: RequestType.MessageEdit;
};

//
// server
//

export type MessageDeliveredResponse = MessageActionResponse<'isDelivered'> & {
  id: null;
  type: RequestType.MessageDelivered;
};
