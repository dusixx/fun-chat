import { Element } from '../../components/base/element.ts';
import type { Router } from '../../router/router.ts';
import { createView } from './utils/create-view.ts';
import type { ChatSectionView } from './utils/types.ts';

export class ChatSection extends Element {
  private filterInput: ChatSectionView['filterInput'];
  private clearFilter: ChatSectionView['clearFilter'];
  private usersList: ChatSectionView['usersList'];
  private header: ChatSectionView['header'];
  private messageInput: ChatSectionView['messageInput'];
  private messagesList: ChatSectionView['messagesList'];
  private sendMessage: ChatSectionView['sendMessage'];

  constructor(private router: Router) {
    super({ tag: 'section' });

    const {
      wrapper,
      filterInput,
      clearFilter,
      usersList,
      header,
      messageInput,
      messagesList,
      sendMessage,
    } = createView();

    this.filterInput = filterInput;
    this.clearFilter = clearFilter;
    this.usersList = usersList;
    this.header = header;
    this.messageInput = messageInput;
    this.messagesList = messagesList;
    this.sendMessage = sendMessage;

    this.append(wrapper);
  }
}
