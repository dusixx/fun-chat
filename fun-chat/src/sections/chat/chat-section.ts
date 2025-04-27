import type { Button } from '../../components/base/button.ts';
import { Element } from '../../components/base/element.ts';
import type { EmojiList } from '../../components/emoji-list/emoji-list.ts';
// import { EmojiList } from '../../components/emoji-list/emoji-list.ts';
import type { MessageList } from '../../components/message-list/message-list.ts';
import type { Message } from '../../components/message/message.ts';
import type { UserList } from '../../components/user-list/user-list.ts';
import { User } from '../../components/user/user.ts';
import { EventType, KeyboardEventKey } from '../../constants/index.ts';
import type { Router } from '../../router/router.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import { isKeyPressed } from '../../utils/misc.ts';
import { isCustomEventWithTarget, isHTMLTextAreaElement } from '../../utils/type-guards.ts';
import { Pathname } from '../main/routes.ts';
import { createView } from './utils/create-view.ts';
import type { ChatSectionView } from './utils/types.ts';

const isValidMessage = (text: string): boolean => {
  return text.trim().length !== 0;
};

const CSSVAR_MESSAGE_LIST_EMPTY = '--empty-message-list-text';
const MESSAGE_LIST_NO_MESSAGES_TEXT = `"there are no messages here yet"`;
const MESSAGE_LIST_NO_USER_TEXT = `"pick someone to start a conversation"`;

export class ChatSection extends Element {
  private sessionManager: SessionManager = SessionManager.getInstance();

  private userList: UserList;
  private messageList: MessageList;
  private filterInput: ChatSectionView['filterInput'];
  private clearFilter: Button;
  private messageInput: ChatSectionView['messageInput'];
  private sendMessageBtn: Button;
  private logoutBtn: Button;
  private currentUser: ChatSectionView['currentUser'];
  private ownLogin: ChatSectionView['ownLogin'];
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
        messageList.appendNewMessage(messageInfo, true);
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
    this.messageList.node.style.setProperty(CSSVAR_MESSAGE_LIST_EMPTY, text);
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
    this.addListener(EventType.MessageEdit, (event: Event) => {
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
    this.addListener(EventType.MessageDelete, (event: Event) => {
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
      EventType.BeforeContentChange,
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

  private insertEmoji(text: string): void {
    const { messageInput } = this;
    const { node } = messageInput;

    const start = node.selectionStart;
    const end = node.selectionEnd;
    const before = node.value.substring(0, start);
    const after = node.value.substring(end, node.value.length);

    node.value = `${before}${text}${after}`;
    node.selectionStart = node.selectionEnd = start + text.length;
    node.focus();
  }

  private addEmojiListClickHandler(): void {
    const { messageInput } = this;
    this.emojiList.onClick = (emoji: string): void => {
      this.insertEmoji(emoji);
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
