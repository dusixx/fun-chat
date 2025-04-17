export enum RequestType {
  // common
  UserLogin = 'USER_LOGIN',
  UserLogout = 'USER_LOGOUT',
  UserActive = 'USER_ACTIVE',
  UserInactive = 'USER_INACTIVE',
  MessageFromUser = 'MSG_FROM_USER',
  MessageSend = 'MSG_SEND',
  MessageRead = 'MSG_READ',
  MessageDelete = 'MSG_DELETE',
  MessageEdit = 'MSG_EDIT',
  // server
  UserExternalLogin = 'USER_EXTERNAL_LOGIN',
  UserExternalLogout = 'USER_EXTERNAL_LOGOUT',
  MessageDelivered = 'MSG_DELIVER',
  Error = 'ERROR',
  // MessageReadFromServer = 'MSG_READED_FROM_SERVER',
  // MessageDeletedFromServer = 'MSG_DELETED_FROM_SERVER',
  // MessageEditedFromServer = 'MSG_EDITED_FROM_SERVER',
  // MessageSentFromServer = 'MSG_SENDED_FROM_SERVER',
}
