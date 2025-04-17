import type { RequestType } from '../../utils/index.ts';

// export type GeneralRequest = {
//   id: string | null;
//   type: RequestType;
//   payload: unknown;
// };

export type ErrorResponse = {
  id: string;
  type: RequestType.Error;
  payload: {
    error: string;
  };
};
