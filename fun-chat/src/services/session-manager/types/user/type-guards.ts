import { RequestType } from '../../../../constants/index.ts';
import { hasOwnKeys } from '../../../../utils/type-guards.ts';
import type {
  ActiveUsersResponse,
  InactiveUsersResponse,
  UserData,
  UsersResponse,
} from './user.ts';

const isUserData = (v: unknown): v is UserData => {
  return (
    hasOwnKeys<keyof UserData>(v, 'login', 'isLogined') &&
    typeof v.login === 'string' &&
    typeof v.isLogined === 'boolean'
  );
};

export const isUsersResponse = (v: unknown): v is UsersResponse => {
  return (
    hasOwnKeys(v, 'type', 'payload') &&
    hasOwnKeys(v.payload, 'users') &&
    Array.isArray(v.payload.users) &&
    (v.payload.users.length === 0 || isUserData(v.payload.users[0]))
  );
};

export const isActiveUsersResponse = (v: unknown): v is ActiveUsersResponse => {
  return isUsersResponse(v) && v.type === RequestType.UserActive;
};

export const isInactiveUsersResponse = (v: unknown): v is InactiveUsersResponse => {
  return isUsersResponse(v) && v.type === RequestType.UserInactive;
};
