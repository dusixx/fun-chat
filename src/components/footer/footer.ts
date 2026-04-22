import { anchor, div, Element, img, span } from '@components';
import {
  COPYRIGHT_TEXT,
  GH_HOME_HREF,
  GH_LOGO_ALT,
  GH_LOGO_PATH,
  LINK_REL,
  LINK_TARGET,
  RSS_JS_COURSE_HREF,
  RSS_LOGO_ALT,
  RSS_LOGO_PATH,
} from './footer.constants.ts';
import styles from './footer.module.scss';

export class Footer extends Element {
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
        href: RSS_JS_COURSE_HREF,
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
