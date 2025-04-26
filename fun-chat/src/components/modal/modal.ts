import type { Button } from '../base/index.js';
import { Element } from '../base/index.js';
import { isHTMLElement } from './../../utils/type-guards';
import type { div } from './../base/tags';
import { scrollLock } from './utils/scroll-lock.js';

import { KeyboardEventKey, Visibility } from '../../constants/index.js';
import { isKeyPressed } from '../../utils/misc.js';
import type {
  ButtonsVisibility,
  ModalContent,
  ModalProps,
  ModalResult,
  OnCloseModalHandler,
} from './types.js';
import { createView } from './utils/create-view.js';

import { isHTMLButtonElement } from '../../utils/type-guards.js';
import styles from './modal.module.scss';

const { body } = document;

export class Modal extends Element<HTMLDivElement> {
  public parent: HTMLElement | Element;
  public onClose: OnCloseModalHandler = null;
  public onBeforeConfirm: (() => boolean) | null = null;
  public closeOnEscape: boolean;
  public closeOnBackdropClick: boolean;
  private _root: ReturnType<typeof div>;
  private contentRoot: ReturnType<typeof div>;
  private buttonsWrapper: ReturnType<typeof div>;
  private okButton: Button;
  private cancelButton: Button;

  public constructor({
    content,
    closeOnEscape = true,
    onClose = null,
    buttonsVisibility = 'both',
    parent = body,
    closeOnBackdropClick = true,
  }: ModalProps) {
    super({ className: styles.backdrop });

    const { contentWrapper, buttonsWrapper, okButton, cancelButton, modalRoot } = createView();

    this._root = modalRoot;
    this.contentRoot = contentWrapper;
    this.okButton = okButton;
    this.cancelButton = cancelButton;
    this.buttonsWrapper = buttonsWrapper;
    this.onClose = onClose;
    this.parent = parent;
    this.closeOnEscape = closeOnEscape;
    this.closeOnBackdropClick = closeOnBackdropClick;

    okButton.toggleClass(styles.okButton);

    if (content) {
      this.setContent(content);
    }
    this.showButtons(buttonsVisibility);
    this.append(modalRoot);
    this._init();
  }

  public get root(): ReturnType<typeof div> {
    return this._root;
  }

  public open(): void {
    this.toggle(true);
  }

  public close(result: ModalResult): void {
    this.toggle(false);
    this.onClose?.(result);
  }

  public showButtons(status: ButtonsVisibility): void {
    switch (status) {
      case 'cancel':
        this.buttonsWrapper.node.style.display = '';
        this.cancelButton.node.style.display = '';
        this.okButton.node.style.display = Visibility.None;
        break;
      case 'ok':
        this.buttonsWrapper.node.style.display = '';
        this.okButton.node.style.display = '';
        this.cancelButton.node.style.display = Visibility.None;
        break;
      case 'both':
        this.buttonsWrapper.node.style.display = '';
        this.okButton.node.style.display = '';
        this.cancelButton.node.style.display = '';
        break;
      case 'none':
        this.buttonsWrapper.node.style.display = Visibility.None;
    }
  }

  public setContent(content: ModalContent): void {
    this.contentRoot.removeChildren();
    if (typeof content === 'string') {
      this.contentRoot.node.insertAdjacentHTML('beforeend', content);
    } else if (isHTMLElement(content)) {
      this.contentRoot.node.append(content);
    } else {
      this.contentRoot.append(content);
    }
  }

  // "_init" to prevent collisions with descendants implementing "init"
  private _init(): void {
    this.addListener('click', (event) => {
      this.handleBackdropClick(event);
      this.handleButtonClick(event);
    });
  }

  private handleBackdropClick({ target, currentTarget }: Event): void {
    if (this.closeOnBackdropClick && target === currentTarget) {
      this.close('cancelled');
    }
  }

  private handleButtonClick = ({ target }: Event): void => {
    if (!isHTMLButtonElement(target)) {
      return;
    }
    const { okButton, cancelButton, onBeforeConfirm } = this;
    let result: ModalResult = 'confirmed';

    if (target !== okButton.node && target !== cancelButton.node) {
      return;
    }
    result = target === okButton.node ? 'confirmed' : 'cancelled';
    if (result === 'confirmed') {
      // cancelled by user
      if (onBeforeConfirm && !onBeforeConfirm()) {
        return;
      }
    }
    this.close(result);
  };

  private handleDocumentKeydown = (event: KeyboardEvent): void => {
    if (this.closeOnEscape && isKeyPressed(KeyboardEventKey.Escape, event)) {
      this.close('cancelled');
    }
  };

  private render(flag: boolean): void {
    const { parent } = this;

    if (isHTMLElement(parent)) {
      const action = flag ? 'append' : 'removeChild';
      parent[action](this.node);
      return;
    }
    const action = flag ? 'append' : 'removeChild';
    parent[action](this);
  }

  private appendModal(): void {
    scrollLock.toggle(true);
    document.addEventListener('keydown', this.handleDocumentKeydown);

    // if current tab is not active raf will not work and modal will not be closed
    // so we close it immediately
    if (document.visibilityState === 'hidden') {
      this.toggleClass(styles.active, true);
    } else {
      requestAnimationFrame(() => this.toggleClass(styles.active, true));
    }
    this.render(true);
  }

  private removeModal(): void {
    scrollLock.toggle(false);
    document.removeEventListener('keydown', this.handleDocumentKeydown);
    this.toggleClass(styles.active, false);

    // same as raf
    if (document.visibilityState === 'hidden') {
      this.render(false);
      return;
    }
    this.addListener(
      'transitionend',
      () => {
        this.render(false);
      },
      { once: true }
    );
  }

  private toggle(flag: boolean): void {
    if (flag) {
      this.appendModal();
    } else {
      this.removeModal();
    }
  }
}
