import type { Button } from '../../../components/base/button.ts';
import type { div, input, span, textArea } from '../../../components/base/tags.ts';
import type { EmojiList } from '../../../components/emoji-list/emoji-list.ts';
import type { MessageList } from '../../../components/message-list/message-list.ts';
import type { UserList } from '../../../components/user-list/user-list.ts';

export type LeftSideView = {
  leftSideWrapper: ReturnType<typeof div>;
  filterInput: ReturnType<typeof input>;
  clearFilter: Button;
  userList: UserList;
};

export type RightSideView = {
  rightSideWrapper: ReturnType<typeof div>;
  header: ReturnType<typeof div>;
  messageList: MessageList;
  messageInput: ReturnType<typeof textArea>;
  sendMessage: Button;
  logoutButton: Button;
  currentUser: ReturnType<typeof div>;
  ownLogin: ReturnType<typeof span>;
  emojiList: EmojiList;
};

export type ChatSectionView = Omit<LeftSideView, 'leftSideWrapper'> &
  Omit<RightSideView, 'rightSideWrapper'> & {
    wrapper: ReturnType<typeof div>;
  };
