import { Element } from '../../components/base/element.ts';
import type { Modal } from '../../components/modal/modal.ts';

import { EventType } from '../../constants/index.ts';
import { Router } from '../../router/router.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type { Route } from './routes.ts';
import { Pathname, routes } from './routes.ts';
import { createStatusModal } from './utils/status-modal.ts';

export class MainSection extends Element {
  private router: Router;
  private sessionManager: SessionManager = SessionManager.getInstance();
  private currentPathname = Pathname.Root.toString();
  private statusModal: Modal;

  constructor() {
    super({ tag: 'main' });

    this.router = new Router(routes);
    this.router.subscribe('routechange', this.handleRouteChange);

    this.statusModal = createStatusModal(this);
    this.init();
  }

  public setContent(content: Element): void {
    this.removeChildren();
    this.append(content);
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
    this.sessionManager.onSocketClose = (): void => {
      this.statusModal.open();
    };
  }

  private addSocketOpenHandler(): void {
    this.sessionManager.onSocketOpen = (): void => {
      // TODO: не закрывает при переключении с другой вкладки
      this.statusModal.close('confirmed');
    };
  }

  private init(): void {
    this.addSocketCloseHandler();
    this.addSocketOpenHandler();

    // document.addEventListener('visibilitychange', () => {
    //   if (document.visibilityState === 'visible') {
    //     this.statusModal.close('confirmed');
    //   }
    // });
  }
}
