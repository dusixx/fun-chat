import type { Button, div, form, input } from '@components';

export type LoginView = {
  wrapper: ReturnType<typeof div>;
  loginInput: ReturnType<typeof input>;
  passwordInput: ReturnType<typeof input>;
  showPasswordInput: ReturnType<typeof input>;
  loginButton: Button;
  formWrapper: ReturnType<typeof form>;
};
