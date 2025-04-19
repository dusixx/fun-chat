import type { Element } from '../base/element.ts';

export type ModalResult = 'confirmed' | 'cancelled';

export type OnCloseModalHandler = ((result: ModalResult) => void) | null;

export type ButtonsVisibility = 'ok' | 'cancel' | 'both' | 'none';

export type ModalContent = Element | string;

export type ModalProps = {
  content?: ModalContent;
  buttonsVisibility?: ButtonsVisibility;
  onClose?: OnCloseModalHandler;
  parent?: HTMLElement | Element;
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;
};
