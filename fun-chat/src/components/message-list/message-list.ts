import { EventType } from '../../constants/index.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type {
  UserMessageInfo,
  UserMessageStatus,
} from '../../services/session-manager/types/message/message.ts';
import { isCustomEventWithTarget } from '../../utils/type-guards.ts';
import { Element } from '../base/element.ts';
import { div } from '../base/tags.ts';
import { Message } from '../message/message.ts';
import type { User } from '../user/user.ts';
import { Scrollable } from './utils/scrollable.ts';

import styles from './message-list.module.scss';

const DIVIDER_TEXT = 'new messages';

export class MessageList extends Element<HTMLDivElement> {
  private sessionManager: SessionManager = SessionManager.getInstance();
  private messagesMap: Map<string /* id */, Message> = new Map();
  private _currentUser: User | null = null;
  private firstUnread: Message | null = null;
  private divider: ReturnType<typeof div>;
  private scrollable = new Scrollable(this);

  constructor() {
    super({ className: styles.list });
    this.divider = div({ className: styles.divider, text: DIVIDER_TEXT });
    this.init();
  }

  public get currentUser(): User | null {
    return this._currentUser;
  }

  public get haveUnread(): boolean {
    return this.firstUnread !== null;
  }

  public reset(): void {
    this._currentUser = null;
    this.removeChildren();
    this.messagesMap.clear();
  }

  public update(currentUser: User): void {
    this.updateCurrentUser(currentUser);
    this.resetUnread();

    this.removeChildren();
    this.messagesMap.clear();

    const items = currentUser.messageHistory.map((messageInfo) => {
      const message = new Message(messageInfo);

      this.setFirstUnread(message);

      this.messagesMap.set(message.id, message);
      message.toggleClass(styles.listItem, true);

      return message;
    });
    this.append(...items);

    this.showDivider();
    this.scrollToLastMessage();
  }

  public appendMessage = (messageInfo: UserMessageInfo, forceAutoscroll: boolean = false): void => {
    const message = new Message(messageInfo);
    this.messagesMap.set(message.id, message);
    message.toggleClass(styles.listItem, true);

    this.append(message);

    if (this.haveUnread && !forceAutoscroll) {
      return;
    }
    message.node.scrollIntoView();
    this.processUnreadMessages();
  };

  public getMessageByNode(node: Node): Message | undefined {
    return [...this.messagesMap.values()].find((message) => message.node === node);
  }

  private setFirstUnread(message: Message): void {
    if (
      !this.firstUnread &&
      !message.status.isReaded &&
      message.from === this._currentUser?.login
    ) {
      this.firstUnread = message;
    }
  }

  private scrollToLastMessage(): void {
    if (!this.firstUnread && this.children.length > 0) {
      this.children[this.children.length - 1].node.scrollIntoView();
    }
  }

  private showDivider(): void {
    if (!this.firstUnread) {
      return;
    }
    this.beforeChild(this.firstUnread, this.divider);
    void this.scrollable.scrollIntoView(this.divider).then(() => {
      this.addListener('scroll', this.handleScroll, { once: true });
    });
  }

  private resetUnread(): void {
    this.firstUnread = null;
    this.removeListener('scroll', this.handleScroll);
    this.removeChild(this.divider);
  }

  private handleScroll = (): void => {
    if (this.firstUnread) {
      this.processUnreadMessages();
    }
  };

  private addClickHandler(): void {
    this.addListener('click', () => {
      if (this.firstUnread) {
        this.removeListener('scroll', this.handleScroll);
        this.processUnreadMessages();
      }
    });
  }

  private addWheelHandler(): void {
    this.addListener(
      'wheel',
      () => {
        if (this.firstUnread) {
          this.removeListener('scroll', this.handleScroll);
          this.processUnreadMessages();
        }
      },
      { passive: true }
    );
  }

  private processUnreadMessages = (): void => {
    void this.markMessagesAsRead().then(() => {
      this.resetUnread();
    });
  };

  private getUnreadMessages(): UserMessageInfo[] {
    if (!this.currentUser) {
      return [];
    }
    return this.currentUser.messageHistory.filter((messageInfo) => {
      return messageInfo.from === this.currentUser?.login && !messageInfo.status.isReaded;
    });
  }

  private async markMessagesAsRead(): Promise<void> {
    const promises = this.getUnreadMessages().map(({ id }) => {
      return this.sessionManager.markMessageAsRead(id);
    });
    await Promise.all(promises).then(() => {
      if (this.currentUser) {
        this.currentUser.unreadCount = 0;
      }
    });
  }

  private updateCurrentUser(currentUser: User): void {
    this._currentUser = currentUser;
    this.addCurrentUserEventHandlers();
  }

  private deleteMessageFromList = (id: string): void => {
    const message = this.messagesMap.get(id);
    if (!message) {
      return;
    }
    this.removeChild(message);
    this.messagesMap.delete(id);

    if (!this.messagesMap.size) {
      this.resetUnread();
    }
  };

  private updateMessageStatus = (id: string, status: Partial<UserMessageStatus>): void => {
    const message = this.messagesMap.get(id);
    message?.updateStatus(status);
  };

  private handleMessageEdited = (
    id: string,
    text: string,
    status: Partial<UserMessageStatus>
  ): void => {
    const message = this.messagesMap.get(id);
    if (message) {
      message.text = text;
      this.updateMessageStatus(id, status);
    }
  };

  private handleMessageRecieved = (messageInfo: UserMessageInfo): void => {
    if (messageInfo.from === this.currentUser?.login) {
      this.appendMessage(messageInfo, !this.haveUnread);
      if (!this.haveUnread) {
        void this.sessionManager.markMessageAsRead(messageInfo.id);
      }
    }
  };

  private addCurrentUserEventHandlers(): void {
    if (!this.currentUser) {
      return;
    }
    this.currentUser.onMessageReaded = this.updateMessageStatus;
    this.currentUser.onMessageEdited = this.handleMessageEdited;
    this.currentUser.onMessageRecieved = this.handleMessageRecieved;
    this.currentUser.onMessageDeleted = this.deleteMessageFromList;
    this.currentUser.onMessageDeliviered = this.updateMessageStatus;
  }

  private deleteMessage(message: Message): void {
    const { id } = message;
    void this.sessionManager
      .deleteMessage(id)
      .then(() => {
        this.currentUser?.deleteMessageFromHistory(id);
        this.deleteMessageFromList(id);
      })
      .catch(console.debug);
  }

  private addMessageDeleteHandler(): void {
    this.addListener(EventType.MessageDelete, (event: Event) => {
      if (isCustomEventWithTarget<Message>(event)) {
        this.deleteMessage(event.detail.target);
      }
    });
  }

  private init(): void {
    this.addWheelHandler();
    this.addClickHandler();
    this.addMessageDeleteHandler();
  }
}
