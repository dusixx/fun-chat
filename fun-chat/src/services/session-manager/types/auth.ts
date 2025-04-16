import type { RequestType } from '../utils/index.ts';

export type LoginRequest = {
  id: string;
  type: RequestType.UserLogin;
  payload: {
    user: {
      login: string;
      password: string;
    };
  };
};

export type LoginResponse = {
  id: string;
  type: RequestType.UserLogin;
  payload: {
    user: {
      login: string;
      isLogined: boolean;
    };
  };
};

export type LogoutRequest = Omit<LoginRequest, 'type'> & {
  type: RequestType.UserLogout;
};

export type LogoutResponse = Omit<LoginResponse, 'type'> & {
  type: RequestType.UserLogout;
};

export type ThirdPartyLoginRequest = {
  id: null;
  type: RequestType.UserExternalLogin;
  payload: {
    user: {
      login: string;
      isLogined: boolean;
    };
  };
};

export type ThirdPartyLogoutRequest = Omit<ThirdPartyLoginRequest, 'type'> & {
  type: RequestType.UserExternalLogout;
};
