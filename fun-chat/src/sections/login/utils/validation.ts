/* eslint-disable max-len */
import type { Element } from '../../../components/base/element.ts';

export const LOGIN_MIN_LEN = 2;
export const LOGIN_MAX_LEN = 15;
export const PASSWORD_MIN_LEN = 3;
export const PASSWORD_MAX_LEN = 8;

export const LOGIN_PATTERN = `[a-zA-Z][a-zA-Z0-9]{${(LOGIN_MIN_LEN - 1).toString()},${LOGIN_MAX_LEN.toString()}}`;

export const PASSWORD_PATTERN = `[a-zA-Z0-9]{${PASSWORD_MIN_LEN.toString()},${PASSWORD_MAX_LEN.toString()}}`;

export const LOGIN_VALIDITY_MESSAGE = `
  - only latin letters and numbers,
  - no less than ${LOGIN_MIN_LEN.toString()} characters
  - no more than ${LOGIN_MAX_LEN.toString()}
  - the first character is a letter`;

export const PASSWORD_VALIDITY_MESSAGE = `
  - only latin letters and numbers
  - no less than ${PASSWORD_MIN_LEN.toString()} characters
  - no more than ${PASSWORD_MAX_LEN.toString()}`;

export const reportValidity = ({ node }: Element<HTMLInputElement>, message: string): boolean => {
  const { validity } = node;
  if (validity.patternMismatch || validity.valueMissing) {
    node.setCustomValidity(message);
  } else {
    node.setCustomValidity('');
  }
  return node.reportValidity();
};
