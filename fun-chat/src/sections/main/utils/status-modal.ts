import type { Element } from '../../../components/base/element.ts';
import { Modal } from '../../../components/modal/modal.ts';

import styles from '../main.module.scss';

const STATUS_MODAL_WIDTH = '200px';
const CONNECTING_STATUS_TEXT = `
  <div class="${styles.statusModalContent}">
    <img src="./spinner.gif" alt="spinner">
    connecting...
  </div>`;

export const createStatusModal = (parent: Element): Modal => {
  const modal = new Modal({
    content: CONNECTING_STATUS_TEXT,
    buttonsVisibility: 'none',
    parent,
    closeOnEscape: false,
    closeOnBackdropClick: false,
  });
  modal.root.node.style.width = STATUS_MODAL_WIDTH;

  return modal;
};
