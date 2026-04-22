import type { Element, ModalContent } from '@components';
import { Modal } from '@components';
import styles from './main.module.scss';

const MODAL_WIDTH = '270px';

const CONNECTING_STATUS_TEXT = `
  <div class="${styles.statusModalContent}">
    <img src="./spinner.gif" alt="spinner">
    waiting for connection...
  </div>`;

export const createStatusModal = (
  parent: Element,
  content: ModalContent = CONNECTING_STATUS_TEXT
): Modal => {
  const modal = new Modal({
    content,
    buttonsVisibility: 'none',
    parent,
    closeOnEscape: false,
    closeOnBackdropClick: false,
  });
  modal.root.node.style.width = MODAL_WIDTH;

  return modal;
};
