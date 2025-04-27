import { EventType, RequestType, Visibility } from '../../constants/index.ts';
import { SessionManager } from '../../services/session-manager/session-manager.ts';
import type { ExternalAuthResponse } from '../../services/session-manager/types/auth/auth.ts';
import { isExternalAuthResponse } from '../../services/session-manager/types/auth/type-guards.ts';
import type { UserData } from '../../services/session-manager/types/user/user.ts';
import { JSONParse } from '../../utils/misc.ts';
import { isHTMLElement, isStringMessageEvent } from '../../utils/type-guards.ts';
import { Element } from '../base/element.ts';
import { User } from '../user/user.ts';

import styles from './user-list.module.scss';

type OnSelectHandler = ((user: User) => void) | null;

type UserPosition = 'first' | 'last';

export class UserList extends Element<HTMLDivElement> {
  public onSelect: OnSelectHandler = null;
  private _currentUser: User | null = null;
  private sessionManager: SessionManager = SessionManager.getInstance();
  private usersMap: Map<string /* login */, User> = new Map();

  constructor() {
    super({ className: styles.list });

    void this.getUsers().then(this.updateList).catch(console.debug);
    this.init();
  }

  public get currentUser(): User | null {
    return this._currentUser;
  }

  public filter(text: string): void {
    [...this.usersMap.values()].forEach((user) => {
      user.node.style.display = user.login.includes(text) ? '' : Visibility.None;
    });
  }

  private getUserByNode(node: HTMLElement): User | undefined {
    return [...this.usersMap.values()].find((user) => user.node === node);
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

    const promises = users.map((userData) => {
      // do not append yourself
      if (userData.login === this.sessionManager.currentUser.login) {
        return;
      }
      const user = new User(userData, this);
      user.toggleClass(styles.listItem, true);
      this.usersMap.set(user.login, user);

      // udate history first and then append
      return user.updateMessageHistory().then(() => user);
    });
    void Promise.all(promises).then((items) => {
      this.removeChildren();
      this.append(...items);
    });
  };

  private setCurrentUser(targetUser: User): void {
    for (const user of this.usersMap.values()) {
      user.toggleClass(styles.selected, false);
    }
    targetUser.toggleClass(styles.selected, true);
    this._currentUser = targetUser;
  }

  private addClickOnUserHandler(): void {
    this.addListener(EventType.ClickOnUser, ({ target }: Event) => {
      if (!isHTMLElement(target)) {
        return;
      }
      const targetUser = this.getUserByNode(target);
      if (targetUser) {
        this.setCurrentUser(targetUser);

        this.onSelect?.(targetUser);
      }
    });
  }

  private insertUser(user: User, position: UserPosition): void {
    if (!this.children.length) {
      this.append(user);
      return;
    }
    if (position === 'first') {
      this.beforeChild(this.children[0], user);
    } else {
      this.afterChild(this.children[this.children.length - 1], user);
    }
  }

  private addNewUser(userData: UserData): void {
    const user = new User(userData, this);
    user.toggleClass(styles.listItem, true);
    this.usersMap.set(userData.login, user);
    this.insertUser(user, 'first');
  }

  private handleUserExternalAuth(data: ExternalAuthResponse): void {
    const { user } = data.payload;
    const foundUser = this.usersMap.get(user.login);

    if (!foundUser) {
      this.addNewUser(user);
      return;
    }
    if (data.type === RequestType.UserExternalLogin) {
      this.insertUser(foundUser, 'first');
    } else {
      this.insertUser(foundUser, 'last');
    }
  }

  private addSocketMessageHandler(): void {
    this.sessionManager.addEventListener(EventType.SocketMessage, (event: Event): void => {
      if (!isStringMessageEvent(event)) {
        return;
      }
      const data = JSONParse(event.data);
      if (isExternalAuthResponse(data)) {
        this.handleUserExternalAuth(data);
      }
    });
  }

  private init(): void {
    this.addSocketMessageHandler();
    this.addClickOnUserHandler();
  }
}
