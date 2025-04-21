import { div, paragraph, span } from '../../base/tags.ts';

import styles from '../user.module.scss';

type UserView = {
  avatarLoginWrapper: ReturnType<typeof div>;
  avatar: ReturnType<typeof span>;
  activityIndicator: ReturnType<typeof span>;
  userLogin: ReturnType<typeof span>;
  unreadCounter: ReturnType<typeof span>;
};

export const createView = (): UserView => {
  const avatarWrapper = div({ className: styles.avatarWrapper });
  const avatar = span({ className: styles.avatar });
  const activityIndicator = span({ className: styles.activityIndicator });

  avatarWrapper.append(avatar, activityIndicator);

  const userLogin = paragraph({ className: styles.login });

  const avatarLoginWrapper = div({ className: styles.avatarLogin });
  avatarLoginWrapper.append(avatarWrapper, userLogin);

  const unreadCounter = span({ className: styles.unreadCounter });

  return {
    avatarLoginWrapper,
    avatar,
    activityIndicator,
    userLogin,
    unreadCounter,
  };
};
