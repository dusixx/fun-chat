import { isObject } from '../../../utils/misc.ts';
import type { LoginResponse, LogoutResponse } from '../types/auth.ts';
import type { ErrorResponse } from '../types/error.ts';
import { RequestType } from './index.ts';

export const isLoginResponse = (data: unknown): data is LoginResponse => {
  return (
    isObject(data) &&
    'type' in data &&
    data.type === RequestType.UserLogin &&
    'payload' in data &&
    isObject(data.payload) &&
    'user' in data.payload &&
    isObject(data.payload.user) &&
    'isLogined' in data.payload.user &&
    typeof data.payload.user.isLogined === 'boolean'
  );
};

export const isErrorResponse = (data: unknown): data is ErrorResponse => {
  return (
    isObject(data) &&
    'type' in data &&
    data.type === RequestType.Error &&
    'payload' in data &&
    isObject(data.payload) &&
    'error' in data.payload &&
    typeof data.payload.error === 'string'
  );
};

export const isLogoutResponse = (data: unknown): data is LogoutResponse => {
  return (
    isObject(data) &&
    'type' in data &&
    data.type === RequestType.UserLogout &&
    'payload' in data &&
    isObject(data.payload) &&
    'user' in data.payload &&
    isObject(data.payload.user) &&
    'isLogined' in data.payload.user &&
    typeof data.payload.user.isLogined === 'boolean'
  );
};
