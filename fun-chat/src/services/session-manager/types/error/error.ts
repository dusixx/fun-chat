import type { RequestType } from '../../../../constants/index.ts';

export type ErrorResponse = {
  id: string;
  type: RequestType.Error;
  payload: {
    error: string;
  };
};
