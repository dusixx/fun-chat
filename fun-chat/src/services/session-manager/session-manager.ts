import { EventName, isStringMessageEvent, JSONParse, RequestType } from '@common';
import { Socket } from '../socket.ts';
import { BASE_URL } from './session-manager.constants.ts';
import type { UserCredentials } from './session-manager.utils.ts';
import {
  doesRequestMatchResponse,
  getCurrentUserFromStorage,
  setCurrentUserToStorage,
  UnknownDataFormatError,
} from './session-manager.utils.ts';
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

export class SessionManager extends EventTarget {
  private static instance: SessionManager = new SessionManager();

  private socket: Socket = new Socket(BASE_URL);
  private _currentUser: UserCredentials = {
    login: '',
    password: '',
  };

  private constructor() {
    super();
    this._currentUser = getCurrentUserFromStorage();
    if (this.currentUser.login) {
      void this.login(this.currentUser.login, this.currentUser.password).catch(console.debug);
    }
    this.init();
  }

  public get isLogined(): boolean {
    return Boolean(this.currentUser.login);
  }

  public get currentUser(): Readonly<UserCredentials> {
    return this._currentUser;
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
    const response = await this.sendRequest(request);
    if (!isLoginResponse(response)) {
      throw new UnknownDataFormatError();
    }
    this._currentUser = {
      login,
      password,
    };
    return response.payload.user.isLogined;
  }

  public async logout(): Promise<boolean> {
    const request: LogoutRequest = {
      id: crypto.randomUUID(),
      type: RequestType.UserLogout,
      payload: {
        user: this.currentUser,
      },
    };
    const response = await this.sendRequest(request);
    if (!isLogoutResponse(response)) {
      throw new UnknownDataFormatError();
    }
    this._currentUser = {
      login: '',
      password: '',
    };
    return !response.payload.user.isLogined;
  }

  public async sendMessage(message: UserMessage): Promise<UserMessageInfo> {
    const request: MessageSendRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageSend,
      payload: {
        message,
      },
    };
    const response = await this.sendRequest(request);
    if (!isMessageSendResponse(response)) {
      throw new UnknownDataFormatError();
    }
    return response.payload.message;
  }

  public async getMessagesHistory(from: string): Promise<UserMessageInfo[]> {
    const request: MessagesHistoryRequest = {
      id: crypto.randomUUID(),
      type: RequestType.MessageFromUser,
      payload: {
        user: {
          login: from,
        },
      },
    };
    const response = await this.sendRequest(request);
    if (!isMessagesHistoryResponse(response)) {
      throw new UnknownDataFormatError();
    }
    return response.payload.messages;
  }

  public async getActiveUsers(): Promise<UserData[]> {
    return this.getUsers('active');
  }

  public async getInactiveUsers(): Promise<UserData[]> {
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

  public async updateMessageText(messageId: string, text: string): Promise<boolean> {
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
    const response = await this.sendRequest(request);
    if (!isMessageActionResponse(response, status) || response.id === null) {
      throw new UnknownDataFormatError();
    }
    return response.payload.message.status[status];
  }

  private async getUsers(status: UserStatus): Promise<UserData[]> {
    const request: ActiveUsersRequest | InactiveUsersRequest = {
      id: crypto.randomUUID(),
      type: status === 'active' ? RequestType.UserActive : RequestType.UserInactive,
      payload: null,
    };
    const response = await this.sendRequest(request);
    if (!isUsersResponse(response)) {
      throw new UnknownDataFormatError();
    }
    return response.payload.users;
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
    const wasOpened = await this.waitSocketOpen();
    if (!wasOpened) {
      return;
    }
    socket.send(JSON.stringify(request));

    return new Promise((resolve, reject) => {
      const handleResponse = (event: Event): void => {
        if (!isStringMessageEvent(event)) {
          return;
        }
        const response = JSONParse(event.data);
        if (!doesRequestMatchResponse(request, response)) {
          return;
        }
        socket.removeListener('message', handleResponse);

        if (isErrorResponse(response)) {
          reject(new Error(response.payload.error));
        }
        resolve(response);
      };
      socket.addListener('message', handleResponse);
    });
  }

  private addBeforeUnloadHandler(): void {
    window.addEventListener('beforeunload', () => {
      setCurrentUserToStorage(this.currentUser);
    });
  }

  private addSocketMessageHandler(): void {
    this.socket.addListener('message', (event: Event) => {
      this.dispatchEvent(new MessageEvent(EventName.SocketMessage, event));
    });
  }

  private addSocketErrorHandler(): void {
    this.socket.addListener('error', (event: Event) => {
      this.dispatchEvent(new Event(EventName.SocketError, event));
    });
  }

  private addSocketCloseHandler(): void {
    this.socket.addListener('close', (event: Event) => {
      this.dispatchEvent(new CloseEvent(EventName.SocketClose, event));
    });
  }

  private addSocketOpenHandler(): void {
    this.socket.addListener('open', (event: Event) => {
      this.dispatchEvent(new Event(EventName.SocketOpen, event));
    });
  }

  private init(): void {
    this.addBeforeUnloadHandler();
    this.addSocketCloseHandler();
    this.addSocketErrorHandler();
    this.addSocketMessageHandler();
    this.addSocketOpenHandler();
  }
}
