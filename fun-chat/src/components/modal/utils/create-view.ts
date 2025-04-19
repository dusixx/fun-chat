import { Button } from '../../base/index.ts';
import { div } from '../../base/tags.ts';

import styles from '../modal.module.scss';

export enum ButtonText {
  OK = 'ok',
  Cancel = 'cancel',
}

export const createView = (): {
  buttonsWrapper: ReturnType<typeof div>;
  contentWrapper: ReturnType<typeof div>;
  modalRoot: ReturnType<typeof div>;
  okButton: Button;
  cancelButton: Button;
} => {
  const contentWrapper = div({ className: styles.content });
  const okButton = new Button({ className: styles.btn, text: ButtonText.OK });
  const cancelButton = new Button({ className: styles.btn, text: ButtonText.Cancel });
  const buttonsWrapper = div({ className: styles.buttons }, cancelButton, okButton);
  const modalRoot = div({ className: styles.modal }, contentWrapper, buttonsWrapper);

  return { contentWrapper, buttonsWrapper, okButton, cancelButton, modalRoot };
};
