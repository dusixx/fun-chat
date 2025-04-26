import type { Element } from '../../base/element.ts';

export class Scrollable {
  constructor(private target: Element) {}

  public async scrollIntoView(target: Element, scrollStartTimeout: number = 10): Promise<void> {
    target.node.scrollIntoView();
    try {
      await this.waitForScrollStart(scrollStartTimeout);
      await this.waitForScrollEnd();
    } catch {
      return;
    }
  }

  private async waitForScrollEnd(): Promise<void> {
    return new Promise((resolve) => {
      this.target.addListener(
        'scrollend',
        () => {
          resolve();
        },
        { once: true }
      );
    });
  }

  private async waitForScrollStart(timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.target.addListener(
        'scroll',
        () => {
          resolve();
        },
        { once: true }
      );
      setTimeout(reject, timeout);
    });
  }
}
