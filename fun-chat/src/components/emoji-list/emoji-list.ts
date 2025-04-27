import { isHTMLElement } from '../../utils/type-guards.ts';
import type { Button } from '../base/button.ts';
import { Element } from '../base/element.ts';
import type { div } from '../base/index.ts';
import { createView } from './utils/create-view.ts';

import styles from './emoji-list.module.scss';

const LIST_DISABLED_ATTR_NAME = 'data-disabled';

export class EmojiList extends Element<HTMLDivElement> {
  public onClick: ((symbol: string) => void) | null = null;
  private openList: Button;
  private list: ReturnType<typeof div>;

  constructor() {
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

  private addListClickHandler(): void {
    this.list.addListener('click', ({ target }: Event) => {
      if (isHTMLElement(target) && target.classList.contains(styles.item)) {
        this.onClick?.(target.textContent ?? '');
      }
    });
  }

  private init(): void {
    this.addListClickHandler();
  }
}
