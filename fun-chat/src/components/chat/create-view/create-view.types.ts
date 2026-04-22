import type {
  Button,
  div,
  EmojiList,
  input,
  MessageList,
  span,
  textArea,
  UserList,
} from '@components';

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

export type ChatView = Omit<LeftSideView, 'leftSideWrapper'> &
  Omit<RightSideView, 'rightSideWrapper'> & {
    wrapper: ReturnType<typeof div>;
  };
