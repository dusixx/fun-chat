import type { Button } from '../../components/base/button.ts';
import { Element } from '../../components/base/element.ts';
import { showModalMessage } from '../../components/modal/utils/show-modal-message.ts';
import { EventType, InputType, KeyboardEventKey } from '../../constants/index.ts';
import type { Router } from '../../router/router.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import { isKeyPressed } from '../../utils/misc.ts';
import { isError } from '../../utils/type-guards.ts';
import { Pathname } from '../main/routes.ts';
import { createView } from './utils/create-view.ts';
import {
  LOGIN_VALIDITY_MESSAGE,
  PASSWORD_VALIDITY_MESSAGE,
  reportValidity,
} from './utils/validation.ts';

export class LoginSection extends Element {
  private sessionManager: SessionManager = SessionManager.getInstance();

  private loginInput: Element<HTMLInputElement>;
  private passwordInput: Element<HTMLInputElement>;
  private showPasswordInput: Element<HTMLInputElement>;
  private loginButton: Button;

  constructor(private router: Router) {
    super({ tag: 'section' });

    const { wrapper, loginButton, loginInput, passwordInput, showPasswordInput } = createView();
    this.loginInput = loginInput;
    this.passwordInput = passwordInput;
    this.loginButton = loginButton;
    this.showPasswordInput = showPasswordInput;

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
              buttonsVisibility: 'ok',
              parent: this,
            });
          }
        });
    };
  }

  private handleDocumentKeydown = (event: Event): void => {
    if (isKeyPressed(KeyboardEventKey.Enter, event)) {
      event.preventDefault();
      this.loginButton.node.click();
    }
  };

  private removeDocumentKeydownHandler = (): void => {
    document.removeEventListener('keydown', this.handleDocumentKeydown);
  };

  private addDocumentEventHandlers(): void {
    document.addEventListener('keydown', this.handleDocumentKeydown);
    document.addEventListener(EventType.BeforeContentChange, this.removeDocumentKeydownHandler, {
      once: true,
    });
  }

  private addShowPasswordInputChangeHandler(): void {
    const { showPasswordInput, passwordInput } = this;
    showPasswordInput.addListener('change', () => {
      passwordInput.node.type = showPasswordInput.node.checked
        ? InputType.Text
        : InputType.Password;
    });
  }

  private init(): void {
    this.addDocumentEventHandlers();
    this.addShowPasswordInputChangeHandler();
    this.addLoginButtonClickHandler();
    this.addLoginInputHandler();
    this.addPasswordInputHandler();
  }
}
