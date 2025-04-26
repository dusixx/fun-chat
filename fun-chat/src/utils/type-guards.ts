import type { Element } from '../components/base/element.ts';

export const isPositiveInt = (v: number | string): v is number => {
  const number = typeof v === 'number' ? v : parseFloat(v);
  return Number.isInteger(number);
};

export const isObject = (v: unknown): v is object => {
  return v != null && typeof v === 'object';
};

export const isHTMLSelectElement = (v: unknown): v is HTMLSelectElement => {
  return v instanceof HTMLSelectElement;
};

export const isHTMLInputElement = (v: unknown): v is HTMLInputElement => {
  return v instanceof HTMLInputElement;
};

export const isHTMLTextAreaElement = (v: unknown): v is HTMLTextAreaElement => {
  return v instanceof HTMLTextAreaElement;
};

export const isHTMLElement = (v: unknown): v is HTMLElement => {
  return v instanceof HTMLElement;
};

export const isHTMLButtonElement = (v: unknown): v is HTMLButtonElement => {
  return v instanceof HTMLButtonElement;
};

export const isError = (v: unknown): v is Error => {
  return v instanceof Error;
};

export const hasOwnKeys = <K extends string>(
  v: unknown,
  ...keys: K[]
): v is object & { [key in K]: unknown } => {
  return isObject(v) && keys.every((key) => Object.prototype.hasOwnProperty.call(v, key));
};

export const hasOwnKey = <K extends string>(
  v: unknown,
  key: K
): v is object & { [key in K]: unknown } => {
  return isObject(v) && Object.prototype.hasOwnProperty.call(v, key);
};

export const isStringMessageEvent = (v: unknown): v is MessageEvent<string> => {
  return v instanceof MessageEvent && typeof v.data === 'string';
};

type CustomEventWithTarget<K extends Element> = CustomEvent<K> & {
  detail: {
    target: K;
  };
};

export const isCustomEventWithTarget = <K extends Element>(
  event: Event
): event is CustomEventWithTarget<K> => {
  return event instanceof CustomEvent && hasOwnKeys(event.detail, 'target');
};

export const notEmpty = <T>(value: T | null | undefined): value is T => {
  return value != null;
};
