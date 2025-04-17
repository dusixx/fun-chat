import { hasOwnKeys } from '../../../../utils/type-guards.ts';
import { RequestType } from '../../utils/index.ts';
import type { ErrorResponse } from './error.ts';

export const isErrorResponse = (data: unknown): data is ErrorResponse => {
  return (
    hasOwnKeys(data, 'type', 'payload') &&
    data.type === RequestType.Error &&
    hasOwnKeys(data.payload, 'error') &&
    typeof data.payload.error === 'string'
  );
};
