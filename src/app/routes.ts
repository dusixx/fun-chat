import { Pathname } from '@common';
import type { Element } from '@components';
import { About, Chat, Login, NotFound } from '@components';
import type { Router } from '@router';

export type Route = {
  pathname: string;
  component: (router: Router) => Element;
};

export const routes: Route[] = [
  {
    pathname: Pathname.Login,
    component: (router: Router) => new Login(router),
  },
  {
    pathname: Pathname.Root,
    component: (router: Router) => new Chat(router),
  },
  {
    pathname: Pathname.Chat,
    component: (router: Router) => new Chat(router),
  },
  {
    pathname: Pathname.About,
    component: (router: Router) => new About(router),
  },
  {
    pathname: Pathname.NotFound,
    component: (router: Router) => new NotFound(router),
  },
];
