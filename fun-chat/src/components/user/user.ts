import { EventType, Visibility } from '../../constants/index.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type {
  MessageActionResponse,
  MessageSendResponse,
  UserMessageInfo,
  UserMessageStatus,
} from '../../services/session-manager/types/message/message.ts';
import {
  isMessageActionResponse,
  isMessageSendResponse,
} from '../../services/session-manager/types/message/type-guards.ts';
import type { UserData } from '../../services/session-manager/types/user/user.ts';
import { getRndColorMixCss } from '../../utils/color.ts';
import { JSONParse } from '../../utils/misc.ts';
import { isStringMessageEvent } from '../../utils/type-guards.ts';
import { Element } from '../base/element.ts';
import type { span } from '../base/tags.ts';
import { createView } from './utils/create-view.ts';

import type { ExternalAuthResponse } from '../../services/session-manager/types/auth/auth.ts';
import { isExternalAuthResponse } from '../../services/session-manager/types/auth/type-guards.ts';
import type { UserList } from '../user-list/user-list.ts';
import styles from './user.module.scss';

type OnMessageActionHandler =
  | ((messageId: string, status: Partial<UserMessageStatus>) => void)
  | null;

type OnMessageEditedHandler =
  | ((messageId: string, text: string, status: Partial<UserMessageStatus>) => void)
  | null;

type OnMessageRecievedHandler = ((messageInfo: UserMessageInfo) => void) | null;

type OnMessageDeletedHandler = ((messageId: string) => void) | null;

export class User extends Element<HTMLDivElement> {
  public onMessageDeliviered: OnMessageActionHandler = null;
  public onMessageReaded: OnMessageActionHandler = null;
  public onMessageEdited: OnMessageEditedHandler = null;
  public onMessageRecieved: OnMessageRecievedHandler = null;
  public onMessageDeleted: OnMessageDeletedHandler = null;

  private sessionManager: SessionManager = SessionManager.getInstance();

  private avatar: ReturnType<typeof span>;
  private activityIndicator: ReturnType<typeof span>;
  private userLogin: ReturnType<typeof span>;
  private unreadCounter: ReturnType<typeof span>;
  private _isLogined: boolean = false;
  private _messageHistory: UserMessageInfo[] = [];
  private _unreadCount: number = 0;
  private _login: string;

  constructor(
    { login, isLogined }: UserData,
    private _parent: UserList
  ) {
    super({ className: styles.userWrapper });

    const { avatarLoginWrapper, avatar, activityIndicator, userLogin, unreadCounter } =
      createView();

    this.avatar = avatar;
    this.activityIndicator = activityIndicator;
    this.userLogin = userLogin;
    this.unreadCounter = unreadCounter;

    this._login = login;
    this.isLogined = isLogined;
    this.userLogin.text = login;
    this.avatar.node.style.backgroundColor = getRndColorMixCss();
    this.avatar.text = login[0];

    this.append(avatarLoginWrapper, unreadCounter);
    this.init();
  }

  public get parent(): UserList {
    return this._parent;
  }

  public get messageHistory(): UserMessageInfo[] {
    return this._messageHistory;
  }

  public get unreadCount(): number {
    return this._unreadCount;
  }

  public get isLogined(): boolean {
    return this._isLogined;
  }

  public get login(): string {
    return this._login;
  }

  public set isLogined(flag: boolean) {
    this._isLogined = flag;
    this.activityIndicator.node.style.display = flag ? '' : Visibility.None;
  }

  public set unreadCount(count: number) {
    count = count >= 0 ? count : 0;
    this._unreadCount = count;
    this.unreadCounter.text = count === 0 ? '' : count.toString();
  }

  public set headerMode(flag: boolean) {
    this.toggleClass(styles.headerMode, flag);
  }

  public async updateMessageHistory(): Promise<UserMessageInfo[]> {
    return this.sessionManager
      .getMessagesHistory(this.login)
      .then((history) => {
        this._messageHistory = history;
        this.countUnreadMessages();
        return history;
      })
      .catch((error: unknown) => {
        console.debug(error);
        return [];
      });
  }

  public deleteMessageFromHistory = (id: string): UserMessageInfo | undefined => {
    let deleted;

    this._messageHistory = this._messageHistory.filter((messageInfo) => {
      if (messageInfo.id === id) {
        deleted = messageInfo;
      }
      return messageInfo.id !== id;
    });
    return deleted;
  };

  public updateMessageText = (id: string, newText: string): void => {
    const messageInfo = this.getMessageInfoById(id);
    if (messageInfo) {
      messageInfo.text = newText;
      messageInfo.status.isEdited = true;
    }
  };

  private countUnreadMessages(): void {
    const count = this._messageHistory.reduce((sum, messageInfo) => {
      const isUnread = messageInfo.from === this.login && !messageInfo.status.isReaded;
      return isUnread ? sum + 1 : sum;
    }, 0);
    this.unreadCount = count;
  }

  private getMessageInfoById = (id: string): UserMessageInfo | undefined => {
    return this._messageHistory.find((messageInfo) => messageInfo.id === id);
  };

  private handleMessageDeletedAction(data: MessageActionResponse<'isDeleted'>): void {
    const { message } = data.payload;
    const deleted = this.deleteMessageFromHistory(message.id);
    if (deleted) {
      if (!deleted.status.isReaded) {
        this.unreadCount -= 1;
      }
      this.onMessageDeleted?.(message.id);
    }
  }

  private handleMessageEditedAction(data: MessageActionResponse<'isEdited'>): void {
    const { message } = data.payload;
    const messageInfo = this.getMessageInfoById(message.id);
    if (messageInfo) {
      messageInfo.status.isEdited = message.status.isEdited;
      messageInfo.text = message.text ?? messageInfo.text;

      this.onMessageEdited?.(message.id, message.text ?? messageInfo.text, message.status);
    }
  }

  private handleMessageDeliveredAction(data: MessageActionResponse<'isDelivered'>): void {
    const { message } = data.payload;
    const messageInfo = this.getMessageInfoById(message.id);
    if (messageInfo) {
      messageInfo.status.isDelivered = message.status.isDelivered;

      this.onMessageDeliviered?.(message.id, message.status);
    }
  }

  private handleMessageReadedAction(data: MessageActionResponse<'isReaded'>): void {
    const { message } = data.payload;
    const messageInfo = this.getMessageInfoById(message.id);
    if (messageInfo) {
      messageInfo.status.isReaded = message.status.isReaded;

      this.onMessageReaded?.(message.id, message.status);
    }
  }

  private handleMessageRecieve(data: MessageSendResponse): void {
    const { message } = data.payload;
    if (message.from !== this.login || message.to !== this.sessionManager.currentUser.login) {
      return;
    }
    // console.debug(this.parent.currentUser, '---', this);

    this._messageHistory.push(message);
    if (this.parent.currentUser !== this) {
      this.unreadCount += 1;
    }
    this.onMessageRecieved?.(message);
  }

  private handleUserExternalAuth(data: ExternalAuthResponse): void {
    const { user } = data.payload;
    if (user.login === this.login) {
      this.isLogined = user.isLogined;
      this.dispatchCustom(EventType.ExternalAuth);
    }
  }

  private addSocketMessageHandler(): void {
    this.sessionManager.addEventListener(EventType.SocketMessage, (event: Event) => {
      if (!isStringMessageEvent(event)) {
        return;
      }
      const data = JSONParse(event.data);

      if (isMessageActionResponse(data, 'isDeleted')) {
        this.handleMessageDeletedAction(data);
        return;
      }
      if (isMessageActionResponse(data, 'isDelivered')) {
        this.handleMessageDeliveredAction(data);
        return;
      }
      if (isMessageActionResponse(data, 'isEdited')) {
        this.handleMessageEditedAction(data);
        return;
      }
      if (isMessageActionResponse(data, 'isReaded')) {
        this.handleMessageReadedAction(data);
        return;
      }
      if (isMessageSendResponse(data)) {
        this.handleMessageRecieve(data);
        return;
      }
      if (isExternalAuthResponse(data)) {
        this.handleUserExternalAuth(data);
      }
    });
  }

  private addMouseClickHandler(): void {
    this.addListener('click', () => {
      this.dispatch(EventType.ClickOnUser);
    });
  }

  private init(): void {
    this.addMouseClickHandler();
    this.addSocketMessageHandler();
  }
}
