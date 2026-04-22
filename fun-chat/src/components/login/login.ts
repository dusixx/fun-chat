import { InputType, isError, Pathname, showModalMessage } from '@common';
import type { Button } from '@components';
import { Element } from '@components';
import type { Router } from '@router';
import { SessionManager } from '@services';
import { createView } from './create-view/create-view.ts';
import { LOGIN_VALIDITY_MESSAGE, PASSWORD_VALIDITY_MESSAGE } from './login.constants.ts';
import { reportValidity } from './login.utils.ts';

export class Login extends Element {
  private sessionManager: SessionManager = SessionManager.getInstance();
  private loginInput: Element<HTMLInputElement>;
  private passwordInput: Element<HTMLInputElement>;
  private showPasswordInput: Element<HTMLInputElement>;
  private loginButton: Button;
  private formWrapper: Element<HTMLFormElement>;

  constructor(private router: Router) {
    super({ tag: 'section' });

    const { wrapper, loginButton, loginInput, passwordInput, showPasswordInput, formWrapper } =
      createView();

    this.loginInput = loginInput;
    this.passwordInput = passwordInput;
    this.loginButton = loginButton;
    this.showPasswordInput = showPasswordInput;
    this.formWrapper = formWrapper;

    this.append(wrapper);
    this.init();
  }

  private addLoginInputHandler(): void {
    this.loginInput.addListener('input', () => {
      this.loginInput.node.setCustomValidity('');
    });
  }

  private addPasswordInputHandler(): void {
    this.passwordInput.addListener('input', () => {
      this.passwordInput.node.setCustomValidity('');
    });
  }

  private login(): void {
    const { loginInput, passwordInput } = this;
    this.sessionManager
      .login(loginInput.node.value, passwordInput.node.value)
      .then((success) => {
        if (success) {
          this.router.navigate(Pathname.Chat);
        }
      })
      .catch((error: unknown) => {
        if (isError(error)) {
          showModalMessage(error.message, {
            buttonsVisibility: 'ok',
            parent: this,
          });
        }
      });
  }

  private validateInputs(): boolean {
    const { loginInput, passwordInput } = this;
    return (
      reportValidity(loginInput, LOGIN_VALIDITY_MESSAGE) &&
      reportValidity(passwordInput, PASSWORD_VALIDITY_MESSAGE)
    );
  }

  private addLoginButtonClickHandler(): void {
    this.loginButton.onClick = (): void => {
      if (this.validateInputs()) {
        this.login();
      }
    };
  }

  private addShowPasswordInputChangeHandler(): void {
    const { showPasswordInput, passwordInput } = this;
    showPasswordInput.addListener('change', () => {
      passwordInput.node.type = showPasswordInput.node.checked
        ? InputType.Text
        : InputType.Password;
    });
  }

  private addFormSubmitHandler(): void {
    this.formWrapper.addListener('submit', (event: Event) => {
      event.preventDefault();
    });
  }

  private init(): void {
    this.addFormSubmitHandler();
    this.addShowPasswordInputChangeHandler();
    this.addLoginButtonClickHandler();
    this.addLoginInputHandler();
    this.addPasswordInputHandler();
  }
}
