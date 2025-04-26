import { JSONParse } from '../../../utils/misc.ts';
import { hasOwnKeys } from '../../../utils/type-guards.ts';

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

const ERR_UNKNOWN_DATA_FORMAT = 'unknown data format';

export class UnknownDataFormatError extends Error {
  constructor() {
    super(ERR_UNKNOWN_DATA_FORMAT);
  }
}
