const POLLING_INTERVAL = 500;
const NORMAL_CLOSURE_CODE = 1000;

export type SocketStatus = 'connecting' | 'open' | 'closing' | 'closed';

export class Socket {
  private socket: WebSocket;
  private url: string;
  private timerId: number = 0;
  private _stopReopening = false;

  constructor(url: string) {
    this.url = url;
    this.socket = new WebSocket(url);
    this.init();
  }

  public get status(): SocketStatus {
    const { socket } = this;
    switch (socket.readyState) {
      case socket.CONNECTING:
        return 'connecting';
      case socket.OPEN:
        return 'open';
      case socket.CLOSING:
        return 'closing';
      default:
        return 'closed';
    }
  }

  public stopReopening(): void {
    this._stopReopening = true;
  }

  public send(data: Parameters<typeof this.socket.send>['0']): void {
    this.socket.send(data);
  }

  public open(url: string): void {
    this.url = url;
    this.close();
    this.reopen();
  }

  public close(): void {
    this.socket.close(NORMAL_CLOSURE_CODE);
  }

  public addListener(
    type: keyof WebSocketEventMap,
    listener: Parameters<typeof this.socket.addEventListener>[1],
    options: Parameters<typeof this.socket.addEventListener>[2] = false
  ): void {
    this.socket.addEventListener(type, listener, options);
  }

  public removeListener(
    type: keyof WebSocketEventMap,
    listener: Parameters<typeof this.socket.removeEventListener>[1],
    options: Parameters<typeof this.socket.removeEventListener>[2] = false
  ): void {
    this.socket.removeEventListener(type, listener, options);
  }
  private stopPolling(): void {
    window.clearInterval(this.timerId);
    this.timerId = 0;
    this._stopReopening = false;
  }

  private reopen(): void {
    const { url } = this;
    this.socket = new WebSocket(url);
    this.stopPolling();

    this.timerId = window.setInterval(() => {
      if (this._stopReopening || this.socket.readyState === this.socket.OPEN) {
        this.stopPolling();
        // init handlers for a new socket instance
        this.init();
        return;
      }
      // wait for open
      if (this.socket.readyState === this.socket.CONNECTING) {
        return;
      }
      // closing | closed
      this.socket = new WebSocket(url);
    }, POLLING_INTERVAL);
  }

  private init(): void {
    // TODO: move to SessionManager?
    this.addListener('error', () => {
      this.reopen();
    });
    this.addListener('close', () => {
      this.reopen();
    });
  }
}
