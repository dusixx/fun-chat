import { Pathname } from '@common';
import type { Button } from '@components';
import { Element } from '@components';
import type { Router } from '@router';
import { createView } from './create-view/create-view.ts';
import styles from './header.module.scss';

export class Header extends Element {
  private aboutButton: Button;

  constructor(private router: Router) {
    super({ tag: 'header', className: styles.header });

    const { wrapper, aboutButton } = createView();
    this.aboutButton = aboutButton;
    this.append(wrapper);

    this.aboutButton.onClick = (): void => {
      this.router.navigate(Pathname.About);
    };
  }
}
