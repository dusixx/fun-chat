import { Socket } from '../socket/socket.ts';
import { RequestType } from './utils/index.ts';
import { isErrorResponse, isLoginResponse, isLogoutResponse } from './utils/type-guards.ts';

const BASE_PORT = 4000;
const BASE_HOST = 'localhost';
const BASE_URL = `ws://${BASE_HOST}:${BASE_PORT.toString()}`;

const ERR_UNKNOWN_DATA_FORMAT = 'unknown data format';

export class SessionManager {
  private socket: Socket = new Socket(BASE_URL);
  private id: string = crypto.randomUUID();
  private _login: string | null = null;
  private _password: string | null = null;

  public async login(login: string, password: string): Promise<boolean> {
    const data = {
      id: this.id,
      type: RequestType.UserLogin,
      payload: {
        user: {
          login,
          password,
        },
      },
    };
    return this.send(data)
      .then((response) => {
        if (isLoginResponse(response)) {
          this._login = null;
          this._password = null;

          return response.payload.user.isLogined;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug('login:', error);
        return false;
      });
  }

  public async logout(): Promise<boolean> {
    const data = {
      id: this.id,
      type: RequestType.UserLogout,
      payload: {
        user: {
          login: this._login,
          password: this._password,
        },
      },
    };
    return this.send(data)
      .then((response) => {
        if (isLogoutResponse(response)) {
          this._login = null;
          this._password = null;

          return !response.payload.user.isLogined;
        }
        throw new Error(ERR_UNKNOWN_DATA_FORMAT);
      })
      .catch((error: unknown) => {
        console.debug('logout:', error);
        return false;
      });
  }

  private async waitSocketOpen(): Promise<boolean> {
    if (this.socket.status === 'open') {
      return true;
    }
    if (this.socket.status !== 'connecting') {
      return false;
    }
    // wait for connecting -> open
    return await new Promise((resolve) => {
      this.socket.onOpen = (): void => {
        resolve(true);
      };
    });
  }

  private async send(data: unknown): Promise<unknown> {
    const { socket } = this;

    const isOpenned = await this.waitSocketOpen();
    if (!isOpenned) {
      return;
    }
    socket.send(JSON.stringify(data));

    return new Promise((resolve, reject) => {
      socket.onMessage = (response): void => {
        if (isErrorResponse(response)) {
          reject(new Error(response.payload.error));
          return;
        }
        resolve(response);
      };
    });
  }
}
