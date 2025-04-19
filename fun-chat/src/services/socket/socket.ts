const POLLING_INTERVAL = 500;
const NORMAL_CLOSURE_CODE = 1000;

export type SocketStatus = 'connecting' | 'open' | 'closing' | 'closed';

export class Socket extends EventTarget {
  private socket: WebSocket;
  private url: string;
  private timerId: number = 0;
  private _stopReopening = false;

  constructor(url: string) {
    super();
    this.url = url;
    this.socket = this.initSocket();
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

  public send(data: Parameters<typeof this.socket.send>[0]): void {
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

  public removeListener(
    type: keyof WebSocketEventMap,
    listener: Parameters<typeof this.socket.removeEventListener>[1],
    options: Parameters<typeof this.socket.removeEventListener>[2] = false
  ): void {
    this.removeEventListener(type, listener, options);
  }

  public addListener(
    type: keyof WebSocketEventMap,
    listener: Parameters<typeof this.socket.addEventListener>[1],
    options: Parameters<typeof this.socket.addEventListener>[2] = false
  ): void {
    this.addEventListener(type, listener, options);
  }

  private stopPolling(): void {
    this._stopReopening = false;
    window.clearInterval(this.timerId);
    this.timerId = 0;
  }

  private initSocket(): WebSocket {
    this.socket = new WebSocket(this.url);
    // init handlers for a new socket instance
    this.init();
    return this.socket;
  }

  private reopen(): void {
    this.stopPolling();
    this.initSocket();

    this.timerId = window.setInterval(() => {
      if (this._stopReopening || this.socket.readyState === this.socket.OPEN) {
        this.stopPolling();
        return;
      }
      // wait for open
      if (this.socket.readyState === this.socket.CONNECTING) {
        return;
      }
      // closing | closed
      this.initSocket();
    }, POLLING_INTERVAL);
  }

  private addSocketMessageHandler(): void {
    this.socket.addEventListener('message', (event: Event) => {
      this.dispatchEvent(new MessageEvent(event.type, event));
    });
  }

  private addSocketErrorHandler(): void {
    this.socket.addEventListener('error', (event: Event) => {
      this.dispatchEvent(new Event(event.type, event));
      if (!this.timerId) {
        this.reopen();
      }
    });
  }

  private addSocketOpenHandler(): void {
    this.socket.addEventListener('open', (event: Event) => {
      this.dispatchEvent(new Event(event.type, event));
    });
  }

  private addSocketCloseHandler(): void {
    this.socket.addEventListener('close', (event: Event) => {
      this.dispatchEvent(new CloseEvent(event.type, event));
      if (!this.timerId) {
        this.reopen();
      }
    });
  }

  private init(): void {
    this.addSocketCloseHandler();
    this.addSocketErrorHandler();
    this.addSocketMessageHandler();
    this.addSocketOpenHandler();
  }
}
