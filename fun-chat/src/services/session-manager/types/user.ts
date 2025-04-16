import type { RequestType } from '../utils/index.ts';

export type ActiveUsersRequest = {
  id: string;
  type: RequestType.UserActive;
  payload: null;
};

export type ActiveUsersResponse = {
  id: string;
  type: RequestType.UserActive;
  payload: {
    users: Array<{
      login: string;
      isLogined: boolean;
    }>;
  };
};

export type InactiveUsersRequest = {
  id: string;
  type: RequestType.UserInactive;
  payload: null;
};

export type InactiveUsersResponse = {
  id: string;
  type: RequestType.UserInactive;
  payload: {
    users: Array<{
      login: string;
      isLogined: boolean;
    }>;
  };
};
