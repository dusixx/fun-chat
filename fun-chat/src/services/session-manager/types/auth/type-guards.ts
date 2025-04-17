import { hasOwnKeys } from '../../../../utils/type-guards.ts';
import { RequestType } from '../../utils/index.ts';
import type { AuthResponse, LoginResponse, LogoutResponse } from './response.ts';

const isAuthResponse = (data: unknown): data is AuthResponse => {
  return (
    hasOwnKeys(data, 'type', 'payload') &&
    hasOwnKeys(data.payload, 'user') &&
    hasOwnKeys(data.payload.user, 'isLogined') &&
    typeof data.payload.user.isLogined === 'boolean'
  );
};

export const isLoginResponse = (data: unknown): data is LoginResponse => {
  return isAuthResponse(data) && data.type === RequestType.UserLogin;
};

export const isLogoutResponse = (data: unknown): data is LogoutResponse => {
  return isAuthResponse(data) && data.type === RequestType.UserLogout;
};
