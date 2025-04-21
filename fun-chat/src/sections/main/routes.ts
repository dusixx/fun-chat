import type { Element } from '../../components/base/element.ts';
import type { Router } from '../../router/router.ts';
import { ChatSection } from '../chat/chat-section.ts';
import { InfoSection } from '../info/info.ts';
import { LoginSection } from '../login/login-section.ts';

export enum Pathname {
  Root = '/',
  Login = '/login',
  About = '/about',
  Chat = '/chat',
  NotFound = '/{404}',
}

const ABOUT_PROPS = {
  imagePath: './info.png',
  html: `
    <p>
      Fun Chat by
      <a href="https://github.com/dusixx" target="_blank" rel="noopener noreferrer nofollow">
        @dusixx
      </a>
    </p>`,
};

const NOT_FOUND_PROPS = {
  imagePath: './404.png',
  html: 'Page no found',
};

export type Route = {
  pathname: string;
  component: (router: Router) => Element;
};

export const routes: Route[] = [
  {
    pathname: Pathname.Login,
    component: (router: Router) => new LoginSection(router),
  },
  {
    pathname: Pathname.Root,
    component: (router: Router) => new ChatSection(router),
  },
  {
    pathname: Pathname.Chat,
    component: (router: Router) => new ChatSection(router),
  },
  {
    pathname: Pathname.About,
    component: (router: Router) => new InfoSection(router, ABOUT_PROPS),
  },
  {
    pathname: Pathname.NotFound,
    component: (router: Router) => new InfoSection(router, NOT_FOUND_PROPS),
  },
];
