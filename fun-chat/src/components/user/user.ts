import { EventType, Visibility } from '../../constants/index.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type {
  MessageActionResponse,
  UserMessageInfo,
} from '../../services/session-manager/types/message/message.ts';
// eslint-disable-next-line max-len
import { isMessageActionResponse } from '../../services/session-manager/types/message/type-guards.ts';
import type { UserData } from '../../services/session-manager/types/user/user.ts';
import { getRndColorMixCss } from '../../utils/color.ts';
import { Element } from '../base/element.ts';
import type { span } from '../base/tags.ts';
import { createView } from './utils/create-view.ts';

import styles from './user.module.scss';

export class User extends Element<HTMLDivElement> {
  private sessionManager: SessionManager = SessionManager.getInstance();

  private avatar: ReturnType<typeof span>;
  private activityIndicator: ReturnType<typeof span>;
  private userLogin: ReturnType<typeof span>;
  private unreadCounter: ReturnType<typeof span>;
  private _isLogined: boolean = false;
  private _messagesHistory: UserMessageInfo[] = [];

  constructor({ login, isLogined }: UserData) {
    super({ className: styles.userWrapper });

    const { avatarLoginWrapper, avatar, activityIndicator, userLogin, unreadCounter } =
      createView();

    this.avatar = avatar;
    this.activityIndicator = activityIndicator;
    this.userLogin = userLogin;
    this.unreadCounter = unreadCounter;

    this.isLogined = isLogined;
    this.userLogin.text = login;
    this.avatar.node.style.backgroundColor = getRndColorMixCss();
    this.avatar.text = login[0];

    this.append(avatarLoginWrapper, unreadCounter);
    this.init();
  }

  public get unreadMessages(): number {
    return parseInt(this.unreadCounter.text);
  }

  public get isLogined(): boolean {
    return this._isLogined;
  }

  public get messagesHistory(): Readonly<UserMessageInfo[]> {
    return this._messagesHistory;
  }

  public get login(): string {
    return this.userLogin.text;
  }

  public set isLogined(flag: boolean) {
    this._isLogined = flag;
    this.activityIndicator.node.style.display = flag ? '' : Visibility.None;
  }

  public set unreadMessages(count: number) {
    if (count >= 0) {
      this.unreadCounter.text = count === 0 ? '' : count.toString();
    }
  }

  private async getMessagesHistory(): Promise<UserMessageInfo[]> {
    return this.sessionManager.getMessagesHistory(this.login);
  }

  // TODO: something other than a click can activate!?
  private addMouseClickHandler(): void {
    this.addListener('click', () => {
      this.getMessagesHistory()
        .then((history) => {
          this._messagesHistory = history;
          this.dispatch(EventType.ClickOnUser);
        })
        .catch(console.debug);
    });
  }

  private getMessageInfoById = (id: string): UserMessageInfo | undefined => {
    return this.messagesHistory.find((messageInfo) => messageInfo.id === id);
  };

  private deleteMessageInfoById = (id: string): void => {
    this._messagesHistory = this._messagesHistory.filter((messageInfo) => messageInfo.id !== id);
  };

  private handleMessageDeletedAction(data: MessageActionResponse<'isDeleted'>): void {
    const { id } = data.payload.message;
    this.deleteMessageInfoById(id);
  }

  private handleMessageEditedAction(data: MessageActionResponse<'isEdited'>): void {
    const { message } = data.payload;
    const messageInfo = this.getMessageInfoById(message.id);
    if (messageInfo) {
      messageInfo.status.isEdited = message.status.isEdited;
      messageInfo.text = message.text ?? messageInfo.text;
    }
  }

  private handleMessageDeliveredAction(data: MessageActionResponse<'isDelivered'>): void {
    const { message } = data.payload;
    const messageInfo = this.getMessageInfoById(message.id);
    if (messageInfo) {
      messageInfo.status.isDelivered = message.status.isDelivered;
    }
  }

  private handleMessageReadedAction(data: MessageActionResponse<'isReaded'>): void {
    const { message } = data.payload;
    const messageInfo = this.getMessageInfoById(message.id);
    if (messageInfo) {
      messageInfo.status.isDelivered = message.status.isReaded;
    }
  }

  private addSocketMessageHandler(): void {
    this.sessionManager.onSocketMessage = (data: unknown): void => {
      if (isMessageActionResponse(data, 'isDeleted')) {
        this.handleMessageDeletedAction(data);
      } else if (isMessageActionResponse(data, 'isDelivered')) {
        this.handleMessageDeliveredAction(data);
      } else if (isMessageActionResponse(data, 'isEdited')) {
        this.handleMessageEditedAction(data);
      } else if (isMessageActionResponse(data, 'isReaded')) {
        this.handleMessageReadedAction(data);
      }
    };
  }

  private init(): void {
    this.addMouseClickHandler();
    this.addSocketMessageHandler();
  }
}
