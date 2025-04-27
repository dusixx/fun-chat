/* eslint-disable max-lines-per-function */
import { Button } from '../../../components/base/button.ts';
import { div, form, input, label } from '../../../components/base/tags.ts';
import { InputType } from '../../../constants/index.ts';

import styles from '../login-section.module.scss';
import {
  LOGIN_MAX_LEN,
  LOGIN_MIN_LEN,
  LOGIN_PATTERN,
  PASSWORD_MAX_LEN,
  PASSWORD_MIN_LEN,
  PASSWORD_PATTERN,
} from './validation.ts';

const LOGIN_PLACEHOLDER = 'login';
const PASSWORD_PLACEHOLDER = 'password';
const LOGIN_BTN_TEXT = 'login';
const SHOW_PASSWORD_INPUT_ID = 'show-password-id';
const SHOW_PASSWORD_LABEL_TEXT = 'Show password';
const PASSWORD_AUTOCOMPLETE = 'current-password';
const LOGIN_AUTOCOMPLETE = 'username';

export const createView = (): {
  wrapper: ReturnType<typeof div>;
  loginInput: ReturnType<typeof input>;
  passwordInput: ReturnType<typeof input>;
  showPasswordInput: ReturnType<typeof input>;
  loginButton: Button;
  formWrapper: ReturnType<typeof form>;
} => {
  const formWrapper = form({ className: styles.formWrapper });
  const wrapper = div({ className: styles.wrapper }, formWrapper);

  const loginInput = input({
    className: styles.input,
    pattern: LOGIN_PATTERN,
    placeholder: LOGIN_PLACEHOLDER,
    maxLength: LOGIN_MAX_LEN,
    minLength: LOGIN_MIN_LEN,
    required: true,
    autocomplete: LOGIN_AUTOCOMPLETE,
  });
  const passwordInput = input({
    className: styles.input,
    type: InputType.Password,
    pattern: PASSWORD_PATTERN,
    placeholder: PASSWORD_PLACEHOLDER,
    maxLength: PASSWORD_MAX_LEN,
    minLength: PASSWORD_MIN_LEN,
    required: true,
    autocomplete: PASSWORD_AUTOCOMPLETE,
  });
  const loginButton = new Button({
    className: styles.loginButton,
    text: LOGIN_BTN_TEXT,
    type: 'submit',
  });

  const showPasswordInput = input({
    type: InputType.Checkbox,
    className: styles.showPasswordInput,
    id: SHOW_PASSWORD_INPUT_ID,
  });
  const showPasswordLabel = label(
    {
      className: styles.showPasswordLabel,
      text: SHOW_PASSWORD_LABEL_TEXT,
      htmlFor: SHOW_PASSWORD_INPUT_ID,
    },
    showPasswordInput
  );

  const passwordWrapper = div(
    { className: styles.passwordWrapper },
    passwordInput,
    showPasswordLabel
  );

  formWrapper.append(loginInput, passwordWrapper, loginButton);

  return {
    loginInput,
    passwordInput,
    loginButton,
    wrapper,
    showPasswordInput,
    formWrapper,
  };
};
