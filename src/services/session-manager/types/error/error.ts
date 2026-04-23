import type { RequestType } from '@common';

export type ErrorResponse = {
  id: string;
  type: RequestType.Error;
  payload: {
    error: string;
  };
};
