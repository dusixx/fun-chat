import { EventName, getDateString, Visibility } from '@common';
import type { Button } from '@components';
import { Element } from '@components';
import type { UserMessageInfo, UserMessageStatus } from '@services';
import { SessionManager } from '@services';
import { createView } from './create-view/create-view.ts';
import { FROM_OWN_ALIAS, MessageStatusText } from './message.constants.ts';
import styles from './message.module.scss';

export class Message extends Element<HTMLDivElement> {
  private sessionManager = SessionManager.getInstance();
  private messageText: ReturnType<typeof createView>['messageText'];
  private sendingTime: ReturnType<typeof createView>['sendingTime'];
  private editedStatus: ReturnType<typeof createView>['editedStatus'];
  private messageStatus: ReturnType<typeof createView>['messageStatus'];
  private fromLogin: ReturnType<typeof createView>['fromLogin'];
  private editButton: Button;
  private deleteButton: Button;

  private _id: string;
  private _status: UserMessageStatus;

  constructor(messageInfo: UserMessageInfo) {
    super({ className: styles.messageWrapper });

    const {
      fromLogin,
      sendingTime,
      header,
      messageText,
      editedStatus,
      messageStatus,
      footer,
      deleteButton,
      editButton,
      buttonsWrapper,
    } = createView();

    this.messageText = messageText;
    this.sendingTime = sendingTime;
    this.editedStatus = editedStatus;
    this.messageStatus = messageStatus;
    this.fromLogin = fromLogin;
    this.deleteButton = deleteButton;
    this.editButton = editButton;

    const { id, from, datetime, status, text } = messageInfo;

    this._id = id;

    this.fromLogin.text = from;
    this.time = datetime;
    this.text = text;
    this.editedStatus.text = MessageStatusText.Edited;
    this._status = this.updateStatus(status);

    this.append(header, messageText, footer, buttonsWrapper);
    this.init(from);
  }

  public get id(): string {
    return this._id;
  }

  public get text(): string {
    return this.messageText.text;
  }

  public get status(): UserMessageStatus {
    return this._status;
  }

  public get from(): string {
    return this.fromLogin.text;
  }

  public set time(datetime: number) {
    this.sendingTime.text = getDateString(new Date(datetime));
  }

  public set text(v: string) {
    this.messageText.text = v;
  }

  public updateStatus(status: Partial<UserMessageStatus>): UserMessageStatus {
    this._status = { ...this._status, ...status };
    const { isDelivered, isEdited, isReaded } = this._status;
    const { messageStatus, editedStatus } = this;

    // initial status
    messageStatus.text = MessageStatusText.Sent;

    if (isDelivered) {
      messageStatus.text = MessageStatusText.Delivered;
    }
    if (isReaded) {
      messageStatus.text = MessageStatusText.Read;
    }
    editedStatus.node.style.visibility = isEdited ? Visibility.Visible : Visibility.Hidden;

    return this._status;
  }

  private toggleOwnClass(from: string): void {
    if (from === this.sessionManager.currentUser.login) {
      this.toggleClass(styles.own, true);
      this.fromLogin.text = FROM_OWN_ALIAS;
    }
  }

  private addDeleteMouseDownHandler(): void {
    this.deleteButton.addListener('mousedown', () => {
      this.dispatchCustom(EventName.MessageDelete);
    });
  }

  private addEditMouseDownHandler(): void {
    this.editButton.addListener('mousedown', () => {
      this.dispatchCustom(EventName.MessageEdit);
    });
  }

  private init(from: string): void {
    this.toggleOwnClass(from);
    this.addDeleteMouseDownHandler();
    this.addEditMouseDownHandler();
  }
}
