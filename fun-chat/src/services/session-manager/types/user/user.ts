import type { RequestType } from '../../../../constants/index.ts';

export type UserStatus = 'active' | 'inactive';

export type UserData = {
  login: string;
  isLogined: boolean;
};

//
// request
//

export type UsersRequest = {
  id: string;
  type: unknown;
  payload: null;
};

export type ActiveUsersRequest = UsersRequest & {
  type: RequestType.UserActive;
};

export type InactiveUsersRequest = UsersRequest & {
  type: RequestType.UserInactive;
};

//
// response
//

export type UsersResponse = {
  id: string;
  type: unknown;
  payload: {
    users: UserData[];
  };
};

export type ActiveUsersResponse = UsersResponse & {
  type: RequestType.UserActive;
};

export type InactiveUsersResponse = UsersResponse & {
  type: RequestType.UserInactive;
};
