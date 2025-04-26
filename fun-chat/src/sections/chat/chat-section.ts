import type { Button } from '../../components/base/button.ts';
import { Element } from '../../components/base/element.ts';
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
  // private emojiList = new EmojiList();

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

    this.ownLogin.text = this.sessionManager.currentUser.login;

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

  private addUserListSelectHandler(): void {
    const { userList, messageList } = this;
    userList.onSelect = (currentUser: User): void => {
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

  private addDocumentKeydownHandler(): void {
    document.addEventListener('keydown', (event: Event) => {
      if (event.target !== this.messageInput.node) {
        return;
      }
      if (isKeyPressed(KeyboardEventKey.Escape, event)) {
        this.handleEscapeKeydown();
      } else if (isKeyPressed(KeyboardEventKey.Enter, event)) {
        event.preventDefault();
        this.handleSendMessageClick();
      }
    });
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

  private addBeforeContentChangeHandler(): void {
    document.addEventListener(EventType.BeforeContentChange, () => {
      this.messageList.clear();
    });
  }

  private init(): void {
    this.sendMessageBtn.disabled = true;
    this.messageInput.node.disabled = true;

    this.addBeforeContentChangeHandler();
    this.addMessageDeleteHandler();
    this.addLogoutClickHandler();
    this.addDocumentKeydownHandler();
    this.addMessageEditHandler();
    this.addFilterInputHandler();
    this.addSendMessageClickHandler();
    this.addClearFilterClickHandler();
    this.addMessageInputHandlers();
    this.addUserListSelectHandler();
  }
}
