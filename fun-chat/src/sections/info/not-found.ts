import type { Router } from '../../router/router.ts';
import { InfoSection } from './info.ts';

const NOT_FOUND_PROPS = {
  imagePath: './404.png',
  html: 'Page no found',
};

export class NotFoundSection extends InfoSection {
  constructor(router: Router) {
    super(router, NOT_FOUND_PROPS);
  }
}
