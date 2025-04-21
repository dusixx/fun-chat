// import { Button } from '../../base/button.ts';
import { Button } from '../../base/button.ts';
import { svg } from '../../base/svg-element.ts';
import { div, pre, span } from '../../base/tags.ts';

import styles from '../message.module.scss';

const ICON_EDIT_PATH = './icons-3.svg#icon-pencil2';
const ICON_DELETE_PATH = './icons-3.svg#icon-cross';
const BTN_EDIT_TITLE = 'edit';
const BTN_DELETE_TITLE = 'delete';

type MessageView = {
  fromLogin: ReturnType<typeof span>;
  sendingTime: ReturnType<typeof span>;
  header: ReturnType<typeof div>;
  messageText: ReturnType<typeof pre>;
  editedStatus: ReturnType<typeof span>;
  messageStatus: ReturnType<typeof span>;
  footer: ReturnType<typeof div>;
  buttonsWrapper: ReturnType<typeof div>;
  deleteButton: Button;
  editButton: Button;
};

export const createView = (): MessageView => {
  const fromLogin = span({ className: styles.from });
  const sendingTime = span({ className: styles.time });
  const header = div({ className: styles.header });
  header.append(fromLogin, sendingTime);

  const messageText = pre({ className: styles.text });

  const editedStatus = span({ className: styles.editedStatus });
  const messageStatus = span({ className: styles.status });
  const footer = div({ className: styles.footer });
  footer.append(messageStatus, editedStatus);

  const deleteButton = new Button({ className: styles.deleteBtn, title: BTN_DELETE_TITLE });
  const editButton = new Button({ className: styles.editBtn, title: BTN_EDIT_TITLE });
  const iconEdit = svg(null, { href: ICON_EDIT_PATH });
  const iconDelete = svg(null, { href: ICON_DELETE_PATH });

  deleteButton.node.append(iconDelete.node);
  editButton.node.append(iconEdit.node);
  const buttonsWrapper = div({ className: styles.buttonsWrapper }, deleteButton, editButton);

  return {
    fromLogin,
    sendingTime,
    header,
    messageText,
    editedStatus,
    messageStatus,
    footer,
    deleteButton,
    editButton,
    buttonsWrapper,
  };
};
