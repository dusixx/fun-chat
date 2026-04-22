export * from './color.ts';
export * from './timing-funcs.ts';
export * from './type-guards.ts';

import type { KeyboardEventKey } from '@common';
import { Modal } from '@components/index.ts';
import type { ModalProps } from '@components/modal/modal.types.ts';

export const rndInt = (min: number, max: number): number => {
  return Math.round(min + Math.random() * (max - min));
};

export function JSONParse(data: string | null): unknown {
  try {
    return JSON.parse(data ?? '');
  } catch {
    return;
  }
}

export const getRootCSSVariable = (name: string): string => {
  return getComputedStyle(document.documentElement).getPropertyValue(name);
};

export const fitIntoRange = (v: number | string, min: number, max: number): number => {
  if (Number(v) > max) {
    return max;
  }
  if (Number(v) < min) {
    return min;
  }
  return Number(v);
};

export const randomizeArray = <T>(array: T[], count: number = array.length): T[] => {
  const a = [...array];

  return Array.from(
    { length: Math.min(count, a.length) },
    () => a.splice(rndInt(0, a.length - 1), 1)[0]
  );
};

export const isKeyPressed = (key: KeyboardEventKey, event: Event): boolean => {
  if (!(event instanceof KeyboardEvent)) {
    return false;
  }
  const { key: k, ctrlKey: ctrl, altKey: alt, shiftKey: shift } = event;
  return k === key.toString() && !ctrl && !alt && !shift;
};

export const getDateString = (date: Date): string => {
  const dt = date.toLocaleString('en-us', { month: 'short', day: 'numeric' });

  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const time = `${hours}:${minutes}`;

  return `${dt}, ${time}`;
};

export const isElementVisible = (node: HTMLElement): boolean => {
  const rect = node.getBoundingClientRect();
  const viewHeight = Math.max(document.documentElement.clientHeight, window.innerHeight);
  return !(rect.bottom < 0 || rect.top - viewHeight >= 0);
};

const MODAL_WIDTH_PX = 280;

export const showModalMessage = (htmlText: string, props?: ModalProps): void => {
  const modal = new Modal({ content: htmlText, ...props });
  modal.root.node.style.width = `${MODAL_WIDTH_PX.toString()}px`;
  modal.open();
};
