import type { RequestType } from '../utils/index.ts';

export type UserMessage = {
  id: string;
  from: string;
  to: string;
  text: string;
  datetime: number;
  status: {
    isDelivered: boolean;
    isReaded: boolean;
    isEdited: boolean;
  };
};

export type SendMessageRequest = {
  id: string;
  type: RequestType.MessageSend;
  payload: {
    message: {
      to: string;
      text: string;
    };
  };
};

export type SendMessageResponse = {
  id: string;
  type: RequestType.MessageSend;
  payload: {
    message: UserMessage;
  };
};
