import { RequestType } from '../../../../constants/index.ts';
import { hasOwnKeys } from '../../../../utils/type-guards.ts';

import type {
  AuthResponse,
  ExternalAuthResponse,
  ExternalLoginResponse,
  ExternalLogoutResponse,
  LoginResponse,
  LogoutResponse,
} from './auth.ts';

const isAuthResponse = (data: unknown): data is AuthResponse => {
  return (
    hasOwnKeys(data, 'type', 'payload') &&
    hasOwnKeys(data.payload, 'user') &&
    hasOwnKeys(data.payload.user, 'isLogined') &&
    typeof data.payload.user.isLogined === 'boolean'
  );
};

export const isLoginResponse = (data: unknown): data is LoginResponse => {
  return isAuthResponse(data) && data.type === RequestType.UserLogin && data.id !== null;
};

export const isLogoutResponse = (data: unknown): data is LogoutResponse => {
  return isAuthResponse(data) && data.type === RequestType.UserLogout && data.id !== null;
};

export const isExternalLoginResponse = (data: unknown): data is ExternalLoginResponse => {
  return isAuthResponse(data) && data.type === RequestType.UserExternalLogin && data.id === null;
};

export const isExternalLogoutResponse = (data: unknown): data is ExternalLogoutResponse => {
  return isAuthResponse(data) && data.type === RequestType.UserExternalLogout && data.id === null;
};

export const isExternalAuthResponse = (data: unknown): data is ExternalAuthResponse => {
  return isExternalLoginResponse(data) || isExternalLogoutResponse(data);
};
