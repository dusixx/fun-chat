import { Button, div, img } from '../../../components/base/index.ts';

import styles from '../header.module.scss';

const LOGO_IMG_SRC = './logo.png';
const LOGO_IMG_ALT = 'logo';

export const createView = (): {
  wrapper: ReturnType<typeof div>;
  aboutButton: Button;
} => {
  const wrapper = div({ className: styles.wrapper });
  const logo = img({ className: styles.logo, src: LOGO_IMG_SRC, alt: LOGO_IMG_ALT });
  const aboutButton = new Button({ className: styles.aboutBtn, text: 'about' });

  wrapper.append(logo, aboutButton);

  return {
    wrapper,
    aboutButton,
  };
};
