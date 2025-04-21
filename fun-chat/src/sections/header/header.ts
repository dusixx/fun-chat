import type { Button } from '../../components/base/button.ts';
import { Element } from '../../components/base/element.ts';
import type { Router } from '../../router/router.ts';
import { Pathname } from '../main/routes.ts';
import { createView } from './utils/create-view.ts';

import styles from './header.module.scss';

export class HeaderSection extends Element {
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
