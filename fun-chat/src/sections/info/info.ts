import { Element } from '../../components/base/element.ts';
import { Button, div, img } from '../../components/base/index.ts';
import type { Router } from '../../router/router.ts';
import { Pathname } from '../main/routes.ts';

import styles from './info.module.scss';

type Props = {
  imagePath: string;
  html: string;
};

const IMAGE_SIZE = 40;

export class InfoSection extends Element {
  constructor(router: Router, { imagePath, html }: Props) {
    super({ tag: 'section' });

    const wrapper = div({ className: styles.wrapper });
    const innerWrapper = div({ className: styles.innerWrapper });

    const image = img({
      className: styles.image,
      src: imagePath,
      alt: 'section image',
      width: IMAGE_SIZE,
    });
    const content = div({ className: styles.content });
    content.node.insertAdjacentHTML('beforeend', html);
    const backButton = new Button({ className: styles.back, text: `back` });
    innerWrapper.append(image, content, backButton);

    wrapper.append(innerWrapper);

    this.append(wrapper);

    backButton.onClick = (): void => {
      router.navigate(Pathname.Root);
    };
  }
}
