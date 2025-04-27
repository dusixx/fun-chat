export enum EventType {
  BeforeContentChange = 'beforecontentchange',
  SocketClose = 'socketclose',
  SocketOpen = 'socketopen',
  SocketMessage = 'socketmessage',
  SocketError = 'socketerror',
  ClickOnUser = 'clickonuser',
  UserListSelect = 'userlistselect',
  MessageDelete = 'messagedelete',
  MessageEdit = 'messageedit',
  ExternalAuth = 'externalauth',
  ExternalLogin = 'externallogin',
  ExternalLogout = 'externallogout',
}

export enum RequestType {
  UserLogin = 'USER_LOGIN',
  UserLogout = 'USER_LOGOUT',
  UserActive = 'USER_ACTIVE',
  UserInactive = 'USER_INACTIVE',
  MessageFromUser = 'MSG_FROM_USER',
  MessageSend = 'MSG_SEND',
  MessageRead = 'MSG_READ',
  MessageDelete = 'MSG_DELETE',
  MessageEdit = 'MSG_EDIT',
  UserExternalLogin = 'USER_EXTERNAL_LOGIN',
  UserExternalLogout = 'USER_EXTERNAL_LOGOUT',
  MessageDelivered = 'MSG_DELIVER',
  Error = 'ERROR',
}

export enum Icon {
  Palette = '🎨',
  Rocket = '🚀',
  Stopwatch = '⏱️',
  Hourglass = '⏳',
  PartyingFace = '🥳',
  LeftArrow = '↩',
  Unmuted = '🔊',
  Muted = '🔇',
  FourLeafClover = '🍀',
  Home = '🏠',
  Wheel = '🎡',
  CrystalBall = '🔮',
  Pull8Ball = '🎱',
  Target = '🎯',
  Next = '🡢',
  Previous = '🡠',
  Reward = '🏆',
  Car = '🚘',
  PointingUp = '☝️',
  GameDie = '🎲',
  CrossMark = '❌',
  CheckMark = '✔️',
  CheckMark2 = '✔',
  CrossMark2 = '✖',
  First = '➊',
  Star = '✪',
  Smile = '☻',
  ArrowUp = '↑',
  ArrowDown = '↓',
  ExclamationMark = '❗',
}

export const EMOJI_LIST = [
  ...`
  😀😃😄😁😆😅🤣😂🙂😉😊😇🥰😍🤩😘
  😚😙😏😋😛😜🤪😝🤑🤗🤭🤫🤔🤤🤠🥳
  😎🤓🧐😈👿💀💩🤡👹👺👻👽👾🤖😺😸
  😹😻😼😽🙀😿😾🙈🙉🙊👋👀👍👎✊👊🤛
  🤜👏🙌👐🤲🤝🙏💅🤳💪🦾🦿🦵🦶👂🦻👃🧠
  `,
].filter((char) => !/^[\s]*$/.test(char));

export enum Visibility {
  Visible = 'visible',
  Hidden = 'hidden',
  None = 'none',
}

export enum KeyboardEventKey {
  Escape = 'Escape',
  Enter = 'Enter',
}

export enum InputType {
  Text = 'text',
  Password = 'password',
  Checkbox = 'checkbox',
  Email = 'email',
  Color = 'color',
}
