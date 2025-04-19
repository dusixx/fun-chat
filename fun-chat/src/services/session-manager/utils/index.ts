import { JSONParse } from '../../../utils/misc.ts';
import { hasOwnKeys } from '../../../utils/type-guards.ts';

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

const SS_CURRENT_USER_KEY = 'fc-current-user-7gtr55sd';

export const doesRequestMatchResposne = (request: unknown, response: unknown): boolean => {
  return hasOwnKeys(response, 'id') && hasOwnKeys(request, 'id') && response.id === request.id;
};

export type UserCredentials = {
  login: string;
  password: string;
};

export const isUserCredentials = (v: unknown): v is UserCredentials => {
  return (
    hasOwnKeys(v, 'login', 'password') &&
    typeof v.login === 'string' &&
    typeof v.password === 'string'
  );
};

export const getCurrentUserFromStorage = (): UserCredentials => {
  const data = sessionStorage.getItem(SS_CURRENT_USER_KEY);
  const credentials = JSONParse(data);

  return isUserCredentials(credentials)
    ? credentials
    : {
        login: '',
        password: '',
      };
};

export const setCurrentUserToStorage = (user: UserCredentials): void => {
  sessionStorage.setItem(SS_CURRENT_USER_KEY, JSON.stringify(user));
};
