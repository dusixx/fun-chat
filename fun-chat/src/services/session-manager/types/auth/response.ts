import type { RequestType } from '../../utils/index.ts';

export type AuthResponse = {
  id: string;
  type: unknown;
  payload: {
    user: {
      login: string;
      isLogined: boolean;
    };
  };
};

export type LoginResponse = AuthResponse & {
  type: RequestType.UserLogin;
};

export type LogoutResponse = AuthResponse & {
  type: RequestType.UserLogout;
};

export type ThirdPartyLogoutRequest = AuthResponse & {
  id: null;
  type: RequestType.UserExternalLogout;
};
