import type { Button } from '../../../components/base/button.ts';
import type { div, input, textArea, ul } from '../../../components/base/tags.ts';

export type LeftSideView = {
  leftSideWrapper: ReturnType<typeof div>;
  filterInput: ReturnType<typeof input>;
  clearFilter: Button;
  usersList: ReturnType<typeof ul>;
};

export type RightSideView = {
  rightSideWrapper: ReturnType<typeof div>;
  header: ReturnType<typeof div>;
  messagesList: ReturnType<typeof ul>;
  messageInput: ReturnType<typeof textArea>;
  sendMessage: Button;
};

export type ChatSectionView = Omit<LeftSideView, 'leftSideWrapper'> &
  Omit<RightSideView, 'rightSideWrapper'> & {
    wrapper: ReturnType<typeof div>;
  };
