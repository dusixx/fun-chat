/* eslint-disable max-lines-per-function */
import { InputType } from '@common';
import { Button, div, form, input, label } from '@components';
import {
  LOGIN_MAX_LEN,
  LOGIN_MIN_LEN,
  LOGIN_PATTERN,
  PASSWORD_MAX_LEN,
  PASSWORD_MIN_LEN,
  PASSWORD_PATTERN,
} from '../login.constants.ts';
import styles from '../login.module.scss';
import {
  LOGIN_AUTOCOMPLETE,
  LOGIN_BTN_TEXT,
  LOGIN_PLACEHOLDER,
  PASSWORD_AUTOCOMPLETE,
  PASSWORD_PLACEHOLDER,
  SHOW_PASSWORD_INPUT_ID,
  SHOW_PASSWORD_LABEL_TEXT,
} from './create-view.constants.ts';
import type { LoginView } from './create-view.types.ts';

export const createView = (): LoginView => {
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
