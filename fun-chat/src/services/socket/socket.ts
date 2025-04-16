import { JSONParse } from '../../utils/misc.ts';

const POLLING_INTERVAL = 200;
const NORMAL_CLOSURE_CODE = 1000;

export type SocketStatus = 'connecting' | 'open' | 'closing' | 'closed';

type Handler = (() => void) | null;

type OnMessageHandler = ((data: unknown) => void) | null;

export class Socket {
  public onOpen: Handler = null;
  public onClose: Handler = null;
  public onError: Handler = null;
  public onMessage: OnMessageHandler = null;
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

  private stopPolling(): void {
    window.clearInterval(this.timerId);
    this.timerId = 0;
    this._stopReopening = false;
  }

  private reopen(): void {
    const { url } = this;
    this.socket = new WebSocket(url);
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

  private handleSocketError = (): void => {
    this.onError?.();
    if (!this.timerId) {
      this.reopen();
    }
  };

  private handleSocketOpen = (): void => {
    this.onOpen?.();
  };

  private handleSocketMessage = ({ data }: MessageEvent): void => {
    const parsedData = typeof data === 'string' ? JSONParse(data) : null;
    this.onMessage?.(parsedData);
  };

  private handleSocketClose = (): void => {
    this.onClose?.();
    if (!this.timerId) {
      this.reopen();
    }
  };

  private init(): void {
    const { socket } = this;
    socket.onerror = this.handleSocketError;
    socket.onopen = this.handleSocketOpen;
    socket.onclose = this.handleSocketClose;
    socket.onmessage = this.handleSocketMessage;
  }
}
