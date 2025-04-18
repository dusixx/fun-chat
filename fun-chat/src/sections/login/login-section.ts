import type { Button } from '../../components/base/button.ts';
import { Element } from '../../components/base/element.ts';
import { showModalMessage } from '../../components/modal/utils/show-modal-message.ts';
import type { Router } from '../../router/router.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import { isError } from '../../utils/type-guards.ts';
import { Pathname } from '../main/routes.ts';
import { createView } from './utils/create-view.ts';
import {
  LOGIN_VALIDITY_MESSAGE,
  PASSWORD_VALIDITY_MESSAGE,
  reportValidity,
} from './utils/validation.ts';

export class LoginSection extends Element {
  private loginInput: Element<HTMLInputElement>;
  private passwordInput: Element<HTMLInputElement>;
  private loginButton: Button;
  private sessionManager: SessionManager = SessionManager.getInstance();

  constructor(private router: Router) {
    super({ tag: 'section' });

    const { wrapper, loginButton, loginInput, passwordInput } = createView();
    this.loginInput = loginInput;
    this.passwordInput = passwordInput;
    this.loginButton = loginButton;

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

  private addLoginButtonClickHandler(): void {
    const { loginInput, passwordInput } = this;
    this.loginButton.onClick = (): void => {
      if (
        !reportValidity(loginInput, LOGIN_VALIDITY_MESSAGE) ||
        !reportValidity(passwordInput, PASSWORD_VALIDITY_MESSAGE)
      ) {
        return;
      }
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
              showCancelButton: false,
              parent: this,
            });
          }
        });
    };
  }

  private init(): void {
    this.addLoginButtonClickHandler();
    this.addLoginInputHandler();
    this.addPasswordInputHandler();
  }
}
