import { Element } from '../../components/base/element.ts';
import { anchor, div, img, span } from '../../components/base/tags.ts';

import styles from './footer.module.scss';

const GH_HOME_HREF = 'https://github.com/dusixx';
const RSS_JSCOURSE_HREF = 'https://rs.school/courses/javascript';
const LINK_REL = 'noopener noreferrer nofollow';
const GH_LOGO_PATH = './gh.png';
const RSS_LOGO_PATH = './rss.svg';
const COPYRIGHT_TEXT = '©2025 Fun Chat';
const RSS_LOGO_ALT = 'rs school logo';
const GH_LOGO_ALT = 'github logo';
const LINK_TARGET = '_blank';

export class FooterSection extends Element {
  constructor() {
    super({ tag: 'footer', className: styles.footer });

    const ghLink = anchor(
      {
        className: styles.logo,
        href: GH_HOME_HREF,
        target: LINK_TARGET,
        rel: LINK_REL,
      },
      img({ src: GH_LOGO_PATH, alt: GH_LOGO_ALT })
    );
    const rssLink = anchor(
      {
        className: styles.logo,
        href: RSS_JSCOURSE_HREF,
        target: LINK_TARGET,
        rel: LINK_REL,
      },
      img({ src: RSS_LOGO_PATH, alt: RSS_LOGO_ALT })
    );
    const copyright = span({ text: COPYRIGHT_TEXT, className: styles.copyright });

    const wrapper = div({ className: styles.wrapper }, ghLink, rssLink, copyright);
    this.append(wrapper);
  }
}
