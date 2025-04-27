import { Button } from '../../base/button.ts';
import { div, span } from '../../base/index.ts';
import { svg } from '../../base/svg-element.ts';

import styles from '../emoji-list.module.scss';

const EMOJI_LIST = [
  ...`
  😀😃😄😁😆😅🤣😂🙂😉😊😇🥰😍🤩😘
  😚😙😏😋😛😜🤪😝🤑🤗🤭🤫🤔🤤🤠🥳
  😎🤓🧐😈👿💀💩🤡👹👺👻👽👾🤖😺😸
  😹😻😼😽🙀😿😾🙈🙉🙊👋👀👍👎✊👊🤛
  🤜👏🙌👐🤲🤝🙏💅🤳💪🦾🦿🦵🦶👂🦻👃🧠
  `,
].filter((char) => !/^[\s]*$/.test(char));

const ICON_SMILE_PATH = './icons-3.svg#icon-smile2';
const EMOJI_LIST_BTN_TITLE = 'emoji list';

export const createView = (): {
  openEmojiList: Button;
  emojiList: ReturnType<typeof div>;
} => {
  const iconSmile = svg({ className: styles.iconSmile }, { href: ICON_SMILE_PATH });
  const openEmojiList = new Button({
    className: styles.openBtn,
    title: EMOJI_LIST_BTN_TITLE,
  });
  openEmojiList.node.append(iconSmile.node);

  const items = EMOJI_LIST.map((text) => span({ className: styles.item, text }));
  const emojiList = div({ className: styles.list }, ...items);

  return {
    emojiList,
    openEmojiList,
  };
};
