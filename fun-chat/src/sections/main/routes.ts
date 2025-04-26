import type { Element } from '../../components/base/element.ts';
import type { Router } from '../../router/router.ts';
import { ChatSection } from '../chat/chat-section.ts';
import { AboutSection } from '../info/about.ts';
import { NotFoundSection } from '../info/not-found.ts';
import { LoginSection } from '../login/login-section.ts';

export enum Pathname {
  Root = '/',
  Login = '/login',
  About = '/about',
  Chat = '/chat',
  NotFound = '/{404}',
}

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
    component: (router: Router) => new AboutSection(router),
  },
  {
    pathname: Pathname.NotFound,
    component: (router: Router) => new NotFoundSection(router),
  },
];
