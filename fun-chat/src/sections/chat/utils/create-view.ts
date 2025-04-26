/* eslint-disable max-lines-per-function */
import { Button } from '../../../components/base/button.ts';
import { div, input, span, textArea } from '../../../components/base/tags.ts';
import type { ChatSectionView, LeftSideView, RightSideView } from './types.ts';

import { svg } from '../../../components/base/svg-element.ts';
// import { EmojiList } from '../../../components/emoji-list/emoji-list.ts';
import { MessageList } from '../../../components/message-list/message-list.ts';
import { UserList } from '../../../components/user-list/user-list.ts';
import { Icon } from '../../../constants/index.ts';
import styles from '../chat-section.module.scss';

const FILTER_PLACEHOLDER = 'filter...';
const MESSAGE_PLACEHOLDER = 'your message...';
const ICON_SEND_PATH = './icons-3.svg#icon-send';
const ICON_SMILE_PATH = './icons-3.svg#icon-smile';
const ICON_LOGOUT_PATH = './icons-3.svg#icon-logout';
const LOGOUT_BTN_TITLE = 'logout';
const SEND_BTN_TITLE = 'send message';

const createLeftSideView = (): LeftSideView => {
  const leftSideWrapper = div({ className: styles.leftSide });

  const filterWrapper = div({ className: styles.filterInputWrapper });
  const filterInput = input({ className: styles.filterInput, placeholder: FILTER_PLACEHOLDER });
  const clearFilter = new Button({ className: styles.clearFilter, text: Icon.CrossMark2 });
  filterWrapper.append(filterInput, clearFilter);

  const userList = new UserList();

  leftSideWrapper.append(filterWrapper, userList);

  return {
    leftSideWrapper,
    filterInput,
    clearFilter,
    userList,
  };
};

const createRightSideView = (): RightSideView => {
  const rightSideWrapper = div({ className: styles.rightSide });

  const currentUser = div({ className: styles.headerCurrent });
  const ownLogin = span({ className: styles.headerOwn });

  const logoutButton = new Button({ className: styles.logout, title: LOGOUT_BTN_TITLE });
  const logoutIcon = svg({ className: styles.iconLogout }, { href: ICON_LOGOUT_PATH });
  logoutButton.node.append(logoutIcon.node);

  const headerGroup = div({ className: styles.headerGroup }, ownLogin, logoutButton);

  const header = div({ className: styles.header }, currentUser, headerGroup);

  const messageList = new MessageList();

  const messageInputWrapper = div({ className: styles.messageInputWrapper });
  const messageInput = textArea({
    className: styles.messageInput,
    placeholder: MESSAGE_PLACEHOLDER,
  });
  // const emojiList = new EmojiList();

  const iconSend = svg({ className: styles.iconSend }, { href: ICON_SEND_PATH });
  const sendMessage = new Button({ className: styles.sendMessage, title: SEND_BTN_TITLE });
  sendMessage.node.append(iconSend.node);

  const iconSmile = svg({ className: styles.iconSmile }, { href: ICON_SMILE_PATH });
  const openEmojiList = new Button({ className: styles.openEmojiList, title: SEND_BTN_TITLE });
  // const emojiWrapper = div({}, emojiList, openEmojiList);
  openEmojiList.node.append(iconSmile.node);

  messageInputWrapper.append(messageInput, openEmojiList, sendMessage);

  rightSideWrapper.append(header, messageList, messageInputWrapper);

  return {
    logoutButton,
    currentUser,
    ownLogin,
    rightSideWrapper,
    header,
    messageList,
    messageInput,
    sendMessage,
    openEmojiList,
  };
};

export const createView = (): ChatSectionView => {
  const { leftSideWrapper, filterInput, clearFilter, userList } = createLeftSideView();
  const {
    rightSideWrapper,
    header,
    messageList,
    messageInput,
    sendMessage,
    logoutButton,
    currentUser,
    ownLogin,
    openEmojiList,
  } = createRightSideView();

  const innerWrapper = div({ className: styles.innerWrapper }, leftSideWrapper, rightSideWrapper);
  const wrapper = div({ className: styles.wrapper }, innerWrapper);

  return {
    logoutButton,
    currentUser,
    ownLogin,
    wrapper,
    filterInput,
    clearFilter,
    userList,
    header,
    messageList,
    messageInput,
    sendMessage,
    openEmojiList,
  };
};
