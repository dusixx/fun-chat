import type { RequestType } from '../../utils/index.ts';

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

export type ThirdPartyLoginRequest = AuthRequest & {
  id: null;
  type: RequestType.UserExternalLogin;
};
