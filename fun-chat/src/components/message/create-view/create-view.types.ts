import type { Button, div, pre, span } from '@components';

export type MessageView = {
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
