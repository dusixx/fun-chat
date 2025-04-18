import { Button } from '../../../components/base/button.ts';
import { div, input, textArea, ul } from '../../../components/base/tags.ts';
import type { ChatSectionView, LeftSideView, RightSideView } from './types.ts';

import styles from '../chat-section.module.scss';

const createLeftSideView = (): LeftSideView => {
  const leftSideWrapper = div({ className: styles.leftSide });

  const filterWrapper = div({ className: styles.filterInputWrapper });
  const filterInput = input({ className: styles.filterInput });
  const clearFilter = new Button({ className: styles.clearFilter });
  filterWrapper.append(filterInput, clearFilter);

  const usersList = ul({ className: styles.usersList });

  leftSideWrapper.append(filterWrapper, usersList);

  return {
    leftSideWrapper,
    filterInput,
    clearFilter,
    usersList,
  };
};

const createRightSideView = (): RightSideView => {
  const rightSideWrapper = div({ className: styles.rightSide });

  const header = div({ className: styles.header });
  const messagesList = ul({ className: styles.messagesList });

  const messageInputWrapper = div({ className: styles.messageInputWrapper });
  const messageInput = textArea({ className: styles.messageInput });
  const sendMessage = new Button({ className: styles.sendMessage });
  messageInputWrapper.append(messageInput, sendMessage);

  rightSideWrapper.append(header, messagesList, messageInputWrapper);

  return {
    rightSideWrapper,
    header,
    messagesList,
    messageInput,
    sendMessage,
  };
};

export const createView = (): ChatSectionView => {
  const { leftSideWrapper, filterInput, clearFilter, usersList } = createLeftSideView();
  const { rightSideWrapper, header, messagesList, messageInput, sendMessage } =
    createRightSideView();

  const innerWrapper = div({ className: styles.innerWrapper }, leftSideWrapper, rightSideWrapper);
  const wrapper = div({ className: styles.wrapper }, innerWrapper);

  return {
    wrapper,
    filterInput,
    clearFilter,
    usersList,
    header,
    messagesList,
    messageInput,
    sendMessage,
  };
};
