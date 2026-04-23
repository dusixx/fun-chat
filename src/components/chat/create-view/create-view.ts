/* eslint-disable max-lines-per-function */
import { Icon } from '@common';
import {
  Button,
  div,
  EmojiList,
  input,
  MessageList,
  span,
  svg,
  textArea,
  UserList,
} from '@components';
import styles from '../chat.module.scss';
import {
  FILTER_PLACEHOLDER,
  ICON_LOGOUT_PATH,
  ICON_SEND_PATH,
  LOGOUT_BTN_TITLE,
  MESSAGE_PLACEHOLDER,
  SEND_BTN_TITLE,
} from './create-view.constants.ts';
import type { ChatView, LeftSideView, RightSideView } from './create-view.types.ts';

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
  const emojiList = new EmojiList(messageInput);
  emojiList.toggleClass(styles.emojiListPosition, true);

  const iconSend = svg({ className: styles.iconSend }, { href: ICON_SEND_PATH });
  const sendMessage = new Button({ className: styles.sendMessage, title: SEND_BTN_TITLE });
  sendMessage.node.append(iconSend.node);

  messageInputWrapper.append(messageInput, emojiList, sendMessage);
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
    emojiList,
  };
};

export const createView = (): ChatView => {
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
    emojiList,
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
    emojiList,
  };
};
