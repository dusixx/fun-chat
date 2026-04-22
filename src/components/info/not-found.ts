import type { Router } from '@router';
import { Info } from './info.ts';

const NOT_FOUND_PROPS = {
  imagePath: './404.png',
  html: 'Page no found',
};

export class NotFound extends Info {
  constructor(router: Router) {
    super(router, NOT_FOUND_PROPS);
  }
}
