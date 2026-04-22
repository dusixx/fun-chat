export * from './emoji-list.ts';
export * from './event-name.ts';
export * from './icon.ts';
export * from './request-type.ts';

export enum Pathname {
  Root = '/',
  Login = '/login',
  About = '/about',
  Chat = '/chat',
  NotFound = '/{404}',
}

export enum Visibility {
  Visible = 'visible',
  Hidden = 'hidden',
  None = 'none',
}

export enum KeyboardEventKey {
  Escape = 'Escape',
  Enter = 'Enter',
}

export enum InputType {
  Text = 'text',
  Password = 'password',
  Checkbox = 'checkbox',
  Email = 'email',
  Color = 'color',
}
