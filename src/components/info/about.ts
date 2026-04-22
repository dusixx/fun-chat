import type { Router } from '@router';
import { Info } from './info.ts';

const ABOUT_PROPS = {
  imagePath: './info.png',
  html: `
    <p>
      Fun Chat by
      <a href="https://github.com/dusixx" target="_blank" rel="noopener noreferrer nofollow">
        dusixx
      </a>
    </p>`,
};

export class About extends Info {
  constructor(router: Router) {
    super(router, ABOUT_PROPS);
  }
}
