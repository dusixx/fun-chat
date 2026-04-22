import { routes, type Route } from '@app/routes.ts';
import { EventName, Pathname } from '@common';
import type { Modal } from '@components';
import { div, Element } from '@components';
import { Router } from '@router';
import { SessionManager } from '@services';
import styles from './main.module.scss';
import { createStatusModal } from './main.utils.ts';

export class Main extends Element {
  public router: Router;
  private sessionManager: SessionManager = SessionManager.getInstance();
  private currentPathname = Pathname.Root.toString();
  private statusModal: Modal;
  private wrapper: ReturnType<typeof div>;

  constructor() {
    super({ tag: 'main' });

    this.router = new Router(routes);
    this.router.subscribe('route-change', this.handleRouteChange);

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
    this.dispatch(EventName.BeforeContentChange);
    this.setContent(component(this.router));
    this.currentPathname = route.pathname;
  };

  private addSocketCloseHandler(): void {
    this.sessionManager.addEventListener(EventName.SocketClose, () => {
      this.statusModal.open();
    });
  }

  private addSocketOpenHandler(): void {
    this.sessionManager.addEventListener(EventName.SocketOpen, () => {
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
