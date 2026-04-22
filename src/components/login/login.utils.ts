import type { Element } from '@components';

export const reportValidity = ({ node }: Element<HTMLInputElement>, message: string): boolean => {
  const { validity } = node;
  if (validity.patternMismatch || validity.valueMissing) {
    node.setCustomValidity(message);
  } else {
    node.setCustomValidity('');
  }
  return node.reportValidity();
};
