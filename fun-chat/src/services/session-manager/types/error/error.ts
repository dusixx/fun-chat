import type { RequestType } from '../../utils/index.ts';

export type ErrorResponse = {
  id: string;
  type: RequestType.Error;
  payload: {
    error: string;
  };
};
