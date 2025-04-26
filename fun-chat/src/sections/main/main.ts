import { Element } from '../../components/base/element.ts';
import { div } from '../../components/base/tags.ts';
import type { Modal } from '../../components/modal/modal.ts';
import { EventType } from '../../constants/index.ts';
import { Router } from '../../router/router.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type { Route } from './routes.ts';
import { Pathname, routes } from './routes.ts';
import { createStatusModal } from './utils/status-modal.ts';

import styles from './main.module.scss';

export class MainSection extends Element {
  public router: Router;
  private sessionManager: SessionManager = SessionManager.getInstance();
  private currentPathname = Pathname.Root.toString();
  private statusModal: Modal;
  private wrapper: ReturnType<typeof div>;

  constructor() {
    super({ tag: 'main' });

    this.router = new Router(routes);
    this.router.subscribe('routechange', this.handleRouteChange);

    this.wrapper = div({ className: styles.wrapper });
    this.append(this.wrapper);

    this.statusModal = createStatusModal(this);
    this.init();
  }

  public setContent(content: Element): void {
    this.wrapper.removeChildren();
    this.wrapper.append(content);
  }

  private async relogin(): Promise<void> {
    const { login, password } = this.sessionManager.currentUser;
    try {
      await this.sessionManager.login(login, password);
    } catch {
      return;
    }
  }

  private async refreshCurrentPage(): Promise<void> {
    if (this.sessionManager.isLogined) {
      await this.relogin();
      this.router.navigate(this.currentPathname);
    } else {
      this.router.navigate(Pathname.Login, true);
    }
  }

  private handleRootRoute(): void {
    if (this.sessionManager.isLogined) {
      this.router.navigate(Pathname.Chat);
    } else {
      this.router.navigate(Pathname.Login, true);
    }
  }

  private handleRouteChange = (route: Route): void => {
    const { pathname, component } = route;

    switch (pathname) {
      case Pathname.Root.toString(): {
        this.handleRootRoute();
        return;
      }
      case Pathname.Login.toString(): {
        if (this.sessionManager.isLogined) {
          this.router.navigate(this.currentPathname);
          return;
        }
        break;
      }
      case Pathname.Chat.toString(): {
        if (!this.sessionManager.isLogined) {
          this.router.navigate(Pathname.Login);
          return;
        }
      }
    }
    this.dispatch(EventType.BeforeContentChange);
    this.setContent(component(this.router));
    this.currentPathname = route.pathname;
  };

  private addSocketCloseHandler(): void {
    this.sessionManager.addEventListener(EventType.SocketClose, () => {
      this.statusModal.open();
    });
  }

  private addSocketOpenHandler(): void {
    this.sessionManager.addEventListener(EventType.SocketOpen, () => {
      this.statusModal.close('confirmed');
      void this.refreshCurrentPage();
    });
  }

  private init(): void {
    this.statusModal.open();

    this.addSocketCloseHandler();
    this.addSocketOpenHandler();
  }
}
