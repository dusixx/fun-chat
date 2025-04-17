import { Socket } from '../socket/socket.ts';
import type { LoginRequest, LogoutRequest } from './types/auth/request.ts';
import { isLoginResponse, isLogoutResponse } from './types/auth/type-guards.ts';
import { isErrorResponse } from './types/error/type-guards.ts';
import type {
  MessageActionResponseStatus,
  MessageDeleteRequest,
  MessageEditRequest,
  MessageReadRequest,
  MessagesHistoryRequest,
  SendMessageRequest,
  UserMessage,
  UserMessageInfo,
} from './types/message/message.ts';
import {
  isMessageActionResponse,
  isMessageSendResponse,
  isMessagesHistoryResponse,
} from './types/message/type-guards.ts';
import { isUsersResponse } from './types/user/type-guards.ts';
import type {
  ActiveUsersRequest,
  InactiveUsersRequest,
  UserData,
  UserStatus,
} from './types/user/user.ts';
import { RequestType } from './utils/index.ts';

const BASE_PORT = 4000;
const BASE_HOST = 'localhost';
const BASE_URL = `ws://${BASE_HOST}:${BASE_PORT.toString()}`;

// const WS_URL = 'wss://mik-aleinik.by/chat';

const ERR_UNKNOWN_DATA_FORMAT = 'unknown data format';

// singleton
export class SessionManager {
  private static instance: SessionManager = new SessionManager();
  private socket: Socket = new Socket(BASE_URL);
  private _login: string | null = null;
  private _password: string | null = null;

  private constructor() {}

  public static getInstance(): SessionManager {
    return this.instance;
  }

  public async login(login: string, password: string): Promise<boolean> {
    const data: LoginRequest = {
      id: crypto.randomUUID(),
      type: RequestType.UserLogin,
      payload: {
        user: {
          login,
          password,
        },
      },
    };
    return this.send(data)
      .then((response) => {
        if (isLoginResponse(response)) {
          this._login = null;
          this._password = null;

          return response.payload.user.isLogined;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug('login:', error);
        return false;
      });
  }

  public async logout(): Promise<boolean> {
    const data: LogoutRequest = {
      id: crypto.randomUUID(),
      type: RequestType.UserLogout,
      payload: {
        user: {
          login: this._login ?? '',
          password: this._password ?? '',
        },
      },
    };
    return this.send(data)
      .then((response) => {
        if (isLogoutResponse(response)) {
          this._login = null;
          this._password = null;

          return !response.payload.user.isLogined;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug('logout:', error);
        return false;
      });
  }

  public async sendMessage(message: UserMessage): Promise<UserMessageInfo | null> {
    const data: SendMessageRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageSend,
      payload: { message },
    };
    return this.send(data)
      .then((response) => {
        if (isMessageSendResponse(response)) {
          return response.payload.message;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug(`sendMessage:`, error);
        return null;
      });
  }

  public async getMessagesHistory(from: string): Promise<UserMessageInfo[] | null> {
    const data: MessagesHistoryRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageFromUser,
      payload: {
        user: {
          login: from,
        },
      },
    };
    return this.send(data)
      .then((response) => {
        if (isMessagesHistoryResponse(response)) {
          return response.payload.messages;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug(`getMessagesHistory:`, error);
        return null;
      });
  }

  public async getActiveUsers(): ReturnType<typeof this.getUsers> {
    return this.getUsers('active');
  }

  public async getInactiveUsers(): ReturnType<typeof this.getUsers> {
    return this.getUsers('inactive');
  }

  public async markMessageAsRead(messageId: string): Promise<boolean> {
    const data: MessageReadRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageRead,
      payload: {
        message: {
          id: messageId,
        },
      },
    };
    return this.sendMessageAction(data, 'isReaded');
  }

  public async deleteMessage(messageId: string): Promise<boolean> {
    const data: MessageDeleteRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageDelete,
      payload: {
        message: {
          id: messageId,
        },
      },
    };
    return this.sendMessageAction(data, 'isDeleted');
  }

  public async editMessage(messageId: string, text: string): Promise<boolean> {
    const data: MessageEditRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageEdit,
      payload: {
        message: {
          id: messageId,
          text,
        },
      },
    };
    return this.sendMessageAction(data, 'isEdited');
  }

  private async sendMessageAction(
    data: unknown,
    responseStatus: MessageActionResponseStatus
  ): Promise<boolean> {
    return this.send(data)
      .then((response) => {
        if (isMessageActionResponse(response, responseStatus)) {
          return response.payload.message.status[responseStatus];
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug(`sendMessageAction(${responseStatus}):`, error);
        return false;
      });
  }

  private async getUsers(status: UserStatus): Promise<UserData[] | null> {
    const data: ActiveUsersRequest | InactiveUsersRequest = {
      id: crypto.randomUUID(),
      type: status === 'active' ? RequestType.UserActive : RequestType.UserInactive,
      payload: null,
    };
    return this.send(data)
      .then((response) => {
        if (isUsersResponse(response)) {
          return response.payload.users;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug(`getUsers(${status}):`, error);
        return null;
      });
  }

  private async waitSocketOpen(): Promise<boolean> {
    if (this.socket.status === 'open') {
      return true;
    }
    if (this.socket.status !== 'connecting') {
      return false;
    }
    // wait for connecting -> open
    return await new Promise((resolve) => {
      this.socket.onOpen = (): void => {
        resolve(true);
      };
    });
  }

  private async send(data: unknown): Promise<unknown> {
    const { socket } = this;

    const isOpenned = await this.waitSocketOpen();
    if (!isOpenned) {
      return;
    }
    socket.send(JSON.stringify(data));

    return new Promise((resolve, reject) => {
      socket.onMessage = (response): void => {
        if (isErrorResponse(response)) {
          reject(new Error(response.payload.error));
          return;
        }
        resolve(response);
      };
    });
  }
}
