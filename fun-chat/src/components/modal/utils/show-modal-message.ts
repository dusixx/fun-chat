import { Modal } from '../modal.ts';
import type { ModalProps } from '../types.ts';

const MODAL_WIDTH_PX = 280;

export const showModalMessage = (htmlText: string, props?: ModalProps): void => {
  const modal = new Modal({ content: htmlText, ...props });
  modal.root.node.style.width = `${MODAL_WIDTH_PX.toString()}px`;
  modal.open();
};
