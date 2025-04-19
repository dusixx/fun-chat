import { EventType } from '../../constants/index.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type { UserData } from '../../services/session-manager/types/user/user.ts';
import { isHTMLElement } from '../../utils/type-guards.ts';
import { Element } from '../base/element.ts';
import { li } from '../base/tags.ts';
import { User } from '../user/user.ts';

import styles from './users-list.module.scss';

type OnSelectHandler = ((user: User) => void) | null;

export class UserList extends Element<HTMLUListElement> {
  public onSelect: OnSelectHandler = null;
  private _currentUser: User | null = null;
  private sessionManager: SessionManager = SessionManager.getInstance();
  private usersMap: Map<string, User> = new Map();

  constructor() {
    super({ tag: 'ul', className: styles.list });

    void this.getUsers().then(this.updateList).catch(console.debug);

    this.init();
  }

  public get currentUser(): User | null {
    return this._currentUser;
  }

  private getUserByNode(node: HTMLElement): User | undefined {
    for (const user of this.usersMap.values()) {
      if (user.node === node) {
        return user;
      }
    }
  }

  private async getUsers(): Promise<UserData[]> {
    const { sessionManager } = this;
    return Promise.all([sessionManager.getActiveUsers(), sessionManager.getInactiveUsers()]).then(
      ([activeUsers, inactiveUsers]) => {
        return [...activeUsers, ...inactiveUsers];
      }
    );
  }

  private updateList = (users: UserData[]): void => {
    this.usersMap.clear();

    const items = users.map((userData) => {
      // do not append yourself
      if (userData.login === this.sessionManager.currentUser.login) {
        return;
      }
      const user = new User(userData);
      this.usersMap.set(user.login, user);

      return li({ className: styles.listItem }, user);
    });
    this.removeChildren();
    this.append(...items);
  };

  private addClickOnUserHandler(): void {
    this.addListener(EventType.ClickOnUser, ({ target }: Event) => {
      if (!isHTMLElement(target)) {
        return;
      }
      const targetUser = this.getUserByNode(target);
      if (targetUser) {
        this._currentUser = targetUser;
        this.onSelect?.(targetUser);
      }
    });
  }

  private init(): void {
    this.addClickOnUserHandler();
  }
}
