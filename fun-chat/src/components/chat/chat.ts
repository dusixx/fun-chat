import {
  EventName,
  isCustomEventWithTarget,
  isHTMLTextAreaElement,
  isKeyPressed,
  KeyboardEventKey,
  Pathname,
} from '@common';
import type { Button, EmojiList, Message, MessageList, UserList } from '@components';
import { Element, User } from '@components';
import type { Router } from '@router';
import { SessionManager } from '@services';
import { createView } from './create-view/create-view.ts';
import type { ChatView } from './create-view/create-view.types.ts';

const isValidMessage = (text: string): boolean => {
  return text.trim().length !== 0;
};

const MESSAGE_LIST_EMPTY_CSS_VAR = '--empty-message-list-text';
const MESSAGE_LIST_NO_MESSAGES_TEXT = `"there are no messages here yet"`;
const MESSAGE_LIST_NO_USER_TEXT = `"pick someone to start a conversation"`;

export class Chat extends Element {
  private sessionManager: SessionManager = SessionManager.getInstance();
  private userList: UserList;
  private messageList: MessageList;
  private filterInput: ChatView['filterInput'];
  private clearFilter: Button;
  private messageInput: ChatView['messageInput'];
  private sendMessageBtn: Button;
  private logoutBtn: Button;
  private currentUser: ChatView['currentUser'];
  private ownLogin: ChatView['ownLogin'];
  private editedMessage: Message | null = null;
  private emojiList: EmojiList;

  constructor(private router: Router) {
    super({ tag: 'section' });

    const {
      wrapper,
      filterInput,
      clearFilter,
      userList,
      messageInput,
      messageList,
      sendMessage,
      logoutButton,
      currentUser,
      ownLogin,
      emojiList,
    } = createView();

    this.filterInput = filterInput;
    this.clearFilter = clearFilter;
    this.userList = userList;
    this.messageInput = messageInput;
    this.messageList = messageList;
    this.sendMessageBtn = sendMessage;
    this.logoutBtn = logoutButton;
    this.currentUser = currentUser;
    this.ownLogin = ownLogin;
    this.emojiList = emojiList;

    this.ownLogin.text = `${this.sessionManager.currentUser.login} (you)`;

    this.append(wrapper);
    this.init();
  }

  private sendCurrentMessage(): void {
    const { userList, sessionManager, messageInput, messageList } = this;
    if (!userList.currentUser || !isValidMessage(messageInput.node.value)) {
      this.messageInput.node.value = '';
      return;
    }
    void sessionManager
      .sendMessage({
        to: userList.currentUser.login,
        text: messageInput.node.value,
      })
      .then((messageInfo) => {
        messageList.currentUser?.messageHistory.push(messageInfo);
        messageList.appendMessage(messageInfo, true);
        messageInput.node.value = '';
      })
      .catch(console.debug);
  }

  private updateEditedMessage(): void {
    if (!this.editedMessage) {
      return;
    }
    const { id } = this.editedMessage;
    const newText = this.messageInput.node.value;
    if (!isValidMessage(newText)) {
      this.messageInput.node.value = '';
      return;
    }
    void this.sessionManager
      .updateMessageText(id, newText)
      .then(() => {
        if (this.editedMessage) {
          this.editedMessage.text = newText;
          this.editedMessage.updateStatus({ isEdited: true });
          this.messageList.currentUser?.updateMessageText(id, newText);
          this.messageInput.node.value = '';
          this.editedMessage = null;
        }
      })
      .catch(console.debug);
  }

  private handleSendMessageClick = (): void => {
    if (this.editedMessage) {
      this.updateEditedMessage();
    } else {
      this.sendCurrentMessage();
    }
    this.sendMessageBtn.node.disabled = true;
  };

  private addSendMessageClickHandler(): void {
    this.sendMessageBtn.onClick = this.handleSendMessageClick;
  }

  private addClearFilterClickHandler(): void {
    const { clearFilter, filterInput, userList } = this;
    clearFilter.onClick = (): void => {
      filterInput.node.value = '';
      userList.filter('');
    };
  }

  private addFilterInputHandler(): void {
    const { filterInput, userList } = this;
    filterInput.addListener('input', () => {
      userList.filter(filterInput.node.value);
    });
  }

  private addMessageInputHandlers(): void {
    const { messageInput } = this;
    messageInput.addListener('input', ({ target }: Event) => {
      if (!isHTMLTextAreaElement(target) || target !== messageInput.node) {
        return;
      }
      this.sendMessageBtn.disabled = target.value.length === 0;
    });
  }

  private updateHeaderCurrentUser(user: User): void {
    this.currentUser.removeChildren();
    const userClone = new User(user, this.userList);
    userClone.headerMode = true;
    this.currentUser.append(userClone);
  }

  private setMessageListStatusText(text: string): void {
    this.messageList.node.style.setProperty(MESSAGE_LIST_EMPTY_CSS_VAR, text);
  }

  private addUserListSelectHandler(): void {
    const { userList, messageList } = this;
    userList.onSelect = (currentUser: User): void => {
      this.emojiList.disable = false;
      this.setMessageListStatusText(MESSAGE_LIST_NO_MESSAGES_TEXT);
      messageList.update(currentUser);
      this.messageInput.node.disabled = false;
      this.updateHeaderCurrentUser(currentUser);
    };
  }

  private addMessageEditHandler(): void {
    this.addListener(EventName.MessageEdit, (event: Event) => {
      if (!isCustomEventWithTarget<Message>(event)) {
        return;
      }
      const message = event.detail.target;

      this.editedMessage = message;
      this.messageInput.node.value = message.text;
      this.sendMessageBtn.disabled = false;
      this.messageInput.node.focus();
    });
  }

  private addMessageDeleteHandler(): void {
    this.addListener(EventName.MessageDelete, (event: Event) => {
      if (!isCustomEventWithTarget<Message>(event)) {
        return;
      }
      const message = event.detail.target;
      if (message === this.editedMessage) {
        this.handleEscapeKeydown();
      }
    });
  }

  private handleEscapeKeydown(): void {
    this.messageInput.node.value = '';
    this.messageInput.node.blur();
    this.sendMessageBtn.node.disabled = true;
    this.editedMessage = null;
  }

  private handleDocumentKeydown = (event: Event): void => {
    if (event.target !== this.messageInput.node) {
      return;
    }
    if (isKeyPressed(KeyboardEventKey.Escape, event)) {
      this.handleEscapeKeydown();
    } else if (isKeyPressed(KeyboardEventKey.Enter, event)) {
      event.preventDefault();
      this.handleSendMessageClick();
    }
  };

  private removeDocumentKeydownHandler = (): void => {
    document.removeEventListener('keydown', this.handleDocumentKeydown);
  };

  private addDocumentEventHandlers(): void {
    document.addEventListener('keydown', this.handleDocumentKeydown);
    document.addEventListener(
      EventName.BeforeContentChange,
      () => {
        this.removeDocumentKeydownHandler();
        this.messageList.reset();
      },
      {
        once: true,
      }
    );
  }

  private addLogoutClickHandler(): void {
    this.logoutBtn.onClick = (): void => {
      this.sessionManager
        .logout()
        .then(() => {
          this.router.navigate(Pathname.Login);
        })
        .catch(console.debug);
    };
  }

  private addEmojiListClickHandler(): void {
    const { messageInput } = this;
    this.emojiList.onClick = (): void => {
      this.sendMessageBtn.disabled = messageInput.node.value.length === 0;
    };
  }

  private init(): void {
    this.sendMessageBtn.disabled = true;
    this.messageInput.node.disabled = true;
    this.emojiList.disable = true;

    this.setMessageListStatusText(MESSAGE_LIST_NO_USER_TEXT);

    this.addEmojiListClickHandler();
    this.addDocumentEventHandlers();
    this.addMessageDeleteHandler();
    this.addLogoutClickHandler();
    this.addMessageEditHandler();
    this.addFilterInputHandler();
    this.addSendMessageClickHandler();
    this.addClearFilterClickHandler();
    this.addMessageInputHandlers();
    this.addUserListSelectHandler();
  }
}
