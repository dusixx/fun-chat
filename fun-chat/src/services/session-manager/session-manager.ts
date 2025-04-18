import { JSONParse } from '../../utils/misc.ts';
import { hasOwnKeys, isStringMessageEvent } from '../../utils/type-guards.ts';
import { Socket } from '../socket/socket.ts';
import type { LoginRequest, LogoutRequest } from './types/auth/auth.ts';
import { isLoginResponse, isLogoutResponse } from './types/auth/type-guards.ts';
import { isErrorResponse } from './types/error/type-guards.ts';
import type {
  MessageActionResponseStatus,
  MessageDeleteRequest,
  MessageEditRequest,
  MessageReadRequest,
  MessageSendRequest,
  MessagesHistoryRequest,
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

const BASE_PORT = '4000';
const BASE_HOST = 'localhost';
const BASE_URL = `ws://${BASE_HOST}:${BASE_PORT}`;

const ERR_UNKNOWN_DATA_FORMAT = 'unknown data format';

const doesRequestMatchResposne = (request: unknown, response: unknown): boolean => {
  return hasOwnKeys(response, 'id') && hasOwnKeys(request, 'id') && response.id === request.id;
};

type UserCredentials = {
  login: string | null;
  password: string | null;
};

// singleton
export class SessionManager {
  private static instance: SessionManager = new SessionManager();
  private socket: Socket = new Socket(BASE_URL);
  private currentUser: UserCredentials = {
    login: null,
    password: null,
  };

  private constructor() {
    this.init();
  }

  public get isLoggedIn(): boolean {
    return this.currentUser.login !== null;
  }

  public static getInstance(): SessionManager {
    return this.instance;
  }

  public async login(login: string, password: string): Promise<boolean> {
    const request: LoginRequest = {
      id: crypto.randomUUID(),
      type: RequestType.UserLogin,
      payload: {
        user: {
          login,
          password,
        },
      },
    };
    return this.sendRequest(request)
      .then((response) => {
        if (isLoginResponse(response)) {
          this.currentUser = {
            login,
            password,
          };
          return response.payload.user.isLogined;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        throw error;
        // console.debug('login:', error);
        // return false;
      });
  }

  public async logout(): Promise<boolean> {
    const { login, password } = this.currentUser;
    const rquest: LogoutRequest = {
      id: crypto.randomUUID(),
      type: RequestType.UserLogout,
      payload: {
        user: {
          login: login ?? '',
          password: password ?? '',
        },
      },
    };
    return this.sendRequest(rquest)
      .then((response) => {
        if (isLogoutResponse(response)) {
          this.currentUser = {
            login: null,
            password: null,
          };
          return !response.payload.user.isLogined;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        throw error;
        // console.debug('logout:', error);
        // return false;
      });
  }

  public async sendMessage(message: UserMessage): Promise<UserMessageInfo | null> {
    const request: MessageSendRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageSend,
      payload: {
        message,
      },
    };
    return this.sendRequest(request)
      .then((response) => {
        if (isMessageSendResponse(response)) {
          return response.payload.message;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        throw error;
        // console.debug(`sendMessage:`, error);
        // return null;
      });
  }

  public async getMessagesHistory(from: string): Promise<UserMessageInfo[] | null> {
    const request: MessagesHistoryRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageFromUser,
      payload: {
        user: {
          login: from,
        },
      },
    };
    return this.sendRequest(request)
      .then((response) => {
        if (isMessagesHistoryResponse(response)) {
          return response.payload.messages;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        throw error;
        // console.debug(`getMessagesHistory:`, error);
        // return null;
      });
  }

  public async getActiveUsers(): ReturnType<typeof this.getUsers> {
    return this.getUsers('active');
  }

  public async getInactiveUsers(): ReturnType<typeof this.getUsers> {
    return this.getUsers('inactive');
  }

  public async markMessageAsRead(messageId: string): Promise<boolean> {
    const request: MessageReadRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageRead,
      payload: {
        message: {
          id: messageId,
        },
      },
    };
    return this.sendMessageActionRequest(request, 'isReaded');
  }

  public async deleteMessage(messageId: string): Promise<boolean> {
    const request: MessageDeleteRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageDelete,
      payload: {
        message: {
          id: messageId,
        },
      },
    };
    return this.sendMessageActionRequest(request, 'isDeleted');
  }

  public async updateMessage(messageId: string, text: string): Promise<boolean> {
    const request: MessageEditRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageEdit,
      payload: {
        message: {
          id: messageId,
          text,
        },
      },
    };
    return this.sendMessageActionRequest(request, 'isEdited');
  }

  private async sendMessageActionRequest(
    request: unknown,
    status: MessageActionResponseStatus
  ): Promise<boolean> {
    return this.sendRequest(request)
      .then((response) => {
        if (isMessageActionResponse(response, status) && response.id !== null) {
          return response.payload.message.status[status];
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        throw error;
        // console.debug(`sendMessageAction(${status}):`, error);
        // return false;
      });
  }

  private async getUsers(status: UserStatus): Promise<UserData[] | null> {
    const request: ActiveUsersRequest | InactiveUsersRequest = {
      id: crypto.randomUUID(),
      type: status === 'active' ? RequestType.UserActive : RequestType.UserInactive,
      payload: null,
    };
    return this.sendRequest(request)
      .then((response) => {
        if (isUsersResponse(response)) {
          return response.payload.users;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        throw error;
        // console.debug(`getUsers(${status}):`, error);
        // return null;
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
      this.socket.addListener(
        'open',
        () => {
          resolve(true);
        },
        { once: true }
      );
    });
  }

  private async sendRequest(request: unknown): Promise<unknown> {
    const { socket } = this;

    const isOpenned = await this.waitSocketOpen();
    if (!isOpenned) {
      return;
    }
    socket.send(JSON.stringify(request));

    return new Promise((resolve, reject) => {
      const handleResponse = (event: Event): void => {
        if (!isStringMessageEvent(event)) {
          return;
        }
        const response = JSONParse(event.data);

        if (isErrorResponse(response)) {
          reject(new Error(response.payload.error));
        } else if (doesRequestMatchResposne(request, response)) {
          resolve(response);
        } else {
          return;
        }
        socket.removeListener('message', handleResponse);
      };
      socket.addListener('message', handleResponse);
    });
  }

  private init(): void {
    const { socket } = this;
    socket.addListener('message', (event: Event) => {
      console.debug('socket message:', event);
    });
    socket.addListener('error', (event: Event) => {
      console.debug('socket error:', event);
    });
    socket.addListener('close', (event: Event) => {
      console.debug('socket close:', event);
    });
  }
}
