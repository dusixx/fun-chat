import { Element } from '../../components/base/element.ts';
import { anchor, div, img, span } from '../../components/base/tags.ts';

import styles from './footer.module.scss';

const GH_HOME_HREF = 'https://github.com/dusixx';
const RSS_JSCOURSE_HREF = 'https://rs.school/courses/javascript';
const LINK_REL = 'noopener noreferrer nofollow';
const GH_LOGO_PATH = './gh.png';
const RSS_LOGO_PATH = './rss.svg';
const COPYRIGHT_TEXT = '©2025 Fun Chat';

export class FooterSection extends Element {
  constructor() {
    super({ tag: 'footer', className: styles.footer });
    const wrapper = div({ className: styles.wrapper });
    this.append(wrapper);

    const ghLink = anchor(
      {
        className: styles.logo,
        href: GH_HOME_HREF,
        target: '_blank',
        rel: LINK_REL,
      },
      img({ src: GH_LOGO_PATH, alt: 'gh logo' })
    );
    const rssLink = anchor(
      {
        className: styles.logo,
        href: RSS_JSCOURSE_HREF,
        target: '_blank',
        rel: LINK_REL,
      },
      img({ src: RSS_LOGO_PATH, alt: 'rss logo' })
    );
    const copyright = span({ text: COPYRIGHT_TEXT, className: styles.copyright });

    wrapper.append(ghLink, rssLink, copyright);
    this.append(wrapper);
  }
}
