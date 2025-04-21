import { EventType } from '../../constants/index.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type {
  UserMessageInfo,
  UserMessageStatus,
} from '../../services/session-manager/types/message/message.ts';
import { isHTMLElement } from '../../utils/type-guards.ts';
import { Element } from '../base/element.ts';
import { div } from '../base/tags.ts';
import { Message } from '../message/message.ts';
import type { User } from '../user/user.ts';

import styles from './message-list.module.scss';

const DIVIDER_TEXT = 'new messages';

export class MessageList extends Element<HTMLDivElement> {
  private sessionManager: SessionManager = SessionManager.getInstance();

  private messagesMap: Map<string, Message> = new Map(); // <id, Message>
  private _currentUser: User | null = null;
  private firstUnread: Message | null = null;
  private divider: ReturnType<typeof div>;

  constructor() {
    super({ className: styles.list });
    this.divider = div({ className: styles.divider, text: DIVIDER_TEXT });
    this.init();
  }

  public get currentUser(): User | null {
    return this._currentUser;
  }

  public update(currentUser: User): void {
    this.updateCurrentUser(currentUser);

    this.hideDivider();
    this.firstUnread = null;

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

  public appendMessage = (messageInfo: UserMessageInfo, autoscroll: boolean = true): void => {
    const message = new Message(messageInfo);
    this.messagesMap.set(message.id, message);
    message.toggleClass(styles.listItem, true);

    this.append(message);
    if (autoscroll) {
      message.node.scrollIntoView();
    }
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
    this.firstUnread.node.before(this.divider.node);
    void this.scrollToDivider().then(this.addDividerLogicListeners);
  }

  private hideDivider(): void {
    this.divider.node.remove();
    this.removeListener('click', this.processUnreadMessages);
    this.removeListener('scroll', this.processUnreadMessages);
  }

  private addDividerLogicListeners = (): void => {
    this.addListener('click', this.processUnreadMessages, { once: true });
    this.addListener('scroll', this.processUnreadMessages, { once: true });
  };

  private processUnreadMessages = (): void => {
    void this.markMessagesAsRead().then(() => {
      this.hideDivider();
      this.firstUnread = null;
    });
  };

  private async scrollToDivider(scrollStartTimeout: number = 10): Promise<void> {
    this.divider.node.scrollIntoView();
    try {
      await this.waitForScrollStart(scrollStartTimeout);
      await this.waitForScrollEnd();
    } catch {
      return;
    }
  }

  private async waitForScrollEnd(): Promise<void> {
    return new Promise((resolve) => {
      this.addListener(
        'scrollend',
        () => {
          resolve();
        },
        { once: true }
      );
    });
  }

  private async waitForScrollStart(timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.addListener(
        'scroll',
        () => {
          resolve();
        },
        { once: true }
      );
      setTimeout(reject, timeout);
    });
  }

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

  private deleteMessageListItem = (id: string): void => {
    const message = this.messagesMap.get(id);
    if (!message) {
      return;
    }
    this.removeChild(message);
    this.messagesMap.delete(id);

    if (!this.messagesMap.size) {
      this.hideDivider();
      this.firstUnread = null;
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
      this.appendMessage(messageInfo);
      void this.sessionManager.markMessageAsRead(messageInfo.id);
    }
  };

  private addCurrentUserEventHandlers(): void {
    if (!this.currentUser) {
      return;
    }
    this.currentUser.onMessageReaded = this.updateMessageStatus;
    this.currentUser.onMessageEdited = this.handleMessageEdited;
    this.currentUser.onMessageRecieved = this.handleMessageRecieved;
    this.currentUser.onMessageDeleted = this.deleteMessageListItem;
    this.currentUser.onMessageDeliviered = this.updateMessageStatus;
  }

  private deleteMessage(message: Message): void {
    const { id } = message;
    void this.sessionManager
      .deleteMessage(id)
      .then(() => {
        this.currentUser?.deleteMessageFromHistory(id);
        this.deleteMessageListItem(id);
      })
      .catch(console.debug);
  }

  private addMessageDeleteHandler(): void {
    this.addListener(EventType.MessageDelete, ({ target }: Event) => {
      if (!isHTMLElement(target)) {
        return;
      }
      const message = this.getMessageByNode(target);
      if (message) {
        this.deleteMessage(message);
      }
    });
  }

  private addMessageEditHandler(): void {
    this.addListener(EventType.MessageEdit, ({ target }: Event) => {
      if (!isHTMLElement(target)) {
        return;
      }
      const message = this.getMessageByNode(target);
      if (!message) {
        return;
      }
    });
  }

  private init(): void {
    this.addMessageDeleteHandler();
    this.addMessageEditHandler();
  }
}
