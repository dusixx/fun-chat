import type { Router } from '../../router/router.ts';
import { InfoSection } from './info.ts';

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

export class AboutSection extends InfoSection {
  constructor(router: Router) {
    super(router, ABOUT_PROPS);
  }
}
