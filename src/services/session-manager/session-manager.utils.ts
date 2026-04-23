import { hasOwnKeys, JSONParse } from '@common';
import { ERR_UNKNOWN_DATA_FORMAT, SS_CURRENT_USER_KEY } from './session-manager.constants.ts';

export type UserCredentials = {
  login: string;
  password: string;
};

export const doesRequestMatchResponse = (request: unknown, response: unknown): boolean => {
  return hasOwnKeys(response, 'id') && hasOwnKeys(request, 'id') && response.id === request.id;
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

export class UnknownDataFormatError extends Error {
  constructor() {
    super(ERR_UNKNOWN_DATA_FORMAT);
  }
}
