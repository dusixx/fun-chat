const emojis = `
  😀😃😄😁😆😅🤣😂🙂😉😊😇🥰😍🤩😘
  😚😙😏😋😛😜🤪😝🤑🤗🤭🤫🤔🤤🤠🥳
  😎🤓🧐😈👿💀💩🤡👹👺👻👽👾🤖😺😸
  😹😻😼😽🙀😿😾🙈🙉🙊👋👀👍👎✊👊🤛
  🤜👏🙌👐🤲🤝🙏💅🤳💪🦾🦿🦵🦶👂🦻👃🧠
  `;

export const EMOJI_LIST = [...emojis].filter((char) => !/^[\s]*$/.test(char));
