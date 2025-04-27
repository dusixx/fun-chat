import { isHTMLElement } from '../../utils/type-guards.ts';
import type { Button } from '../base/button.ts';
import { Element } from '../base/element.ts';
import type { div, input, textArea } from '../base/index.ts';
import { createView } from './utils/create-view.ts';

import styles from './emoji-list.module.scss';

const LIST_DISABLED_ATTR_NAME = 'data-disabled';

type InputElement = ReturnType<typeof input> | ReturnType<typeof textArea> | null;

export class EmojiList extends Element<HTMLDivElement> {
  public onClick: ((symbol: string) => void) | null = null;
  private openList: Button;
  private list: ReturnType<typeof div>;

  constructor(public targetInput: InputElement = null) {
    super({ className: styles.emojiList });

    const { emojiList, openEmojiList } = createView();
    this.openList = openEmojiList;
    this.list = emojiList;

    this.append(emojiList, openEmojiList);
    this.init();
  }

  public set disable(flag: boolean) {
    this.setAttribute({ [LIST_DISABLED_ATTR_NAME]: flag });
    this.openList.allowPointerEvents(!flag);
  }

  private insertEmoji(text: string): void {
    if (!this.targetInput) {
      return;
    }
    const { node } = this.targetInput;
    if (node.selectionStart === null || node.selectionEnd === null) {
      return;
    }
    const start = node.selectionStart;
    const end = node.selectionEnd;
    const before = node.value.substring(0, start);
    const after = node.value.substring(end, node.value.length);

    node.value = `${before}${text}${after}`;
    node.selectionStart = node.selectionEnd = start + text.length;
    node.focus();
  }

  private addListClickHandler(): void {
    this.list.addListener('click', ({ target }: Event) => {
      if (isHTMLElement(target) && target.closest(`.${styles.item}`)) {
        this.insertEmoji(target.textContent ?? '');
        this.onClick?.(target.textContent ?? '');
      }
    });
  }

  private init(): void {
    this.addListClickHandler();
  }
}
