import type { RequestType } from '../../../../constants/index.ts';

export type AuthRequest = {
  id: string;
  type: unknown;
  payload: {
    user: {
      login: string;
      password: string;
    };
  };
};

export type LoginRequest = AuthRequest & {
  type: RequestType.UserLogin;
};

export type LogoutRequest = AuthRequest & {
  type: RequestType.UserLogout;
};

export type AuthResponse = {
  id: string | null;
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

//
// server
//

export type ExternalAuthResponse = ExternalLoginResponse | ExternalLogoutResponse;

export type ExternalLoginResponse = AuthResponse & {
  id: null;
  type: RequestType.UserExternalLogin;
};

export type ExternalLogoutResponse = AuthResponse & {
  id: null;
  type: RequestType.UserExternalLogout;
};
