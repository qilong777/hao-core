import type { IPoint2D, IPoint3D } from '@/common/interfaces/common.interface';

export interface ICanvas {
  /** 初始化 */
  mount(container: HTMLElement): void;
  unmount(): void;

  /** 渲染一针 */
  render(): void;

  onBeforeRender(cb: (canvas: ICanvas) => void): void;
  offBeforeRender(cb: (canvas: ICanvas) => void): void;

  onAfterRender(cb: (canvas: ICanvas) => void): void;
  offAfterRender(cb: (canvas: ICanvas) => void): void;

  /** 显隐切换 */
  setVisible(visible: boolean): void;

  /** 设置背景色 */
  setBgColor(color: number | string): void;

  /** 获取世界坐标 */
  getWorldPosition(screenPos: IPoint2D): IPoint3D;

  /** 获取屏幕坐标 */
  getScreenPosition(worldPos: IPoint3D): IPoint2D;

  /** 获取世界距离根据屏幕像素 */
  getWorldDistanceByPixel(pixel: number): number;

  /** 销毁 */
  dispose(): void;

  /** 窗口大小变换 */
  resize(width: number, height: number): void;

  /** 设置鼠标样式 */
  setCursor(cursor: string): void;

  /** 获取鼠标样式 */
  getCursor(): string;

  getCanvasDom(): HTMLCanvasElement;

  fullScreen(...options: any): void;

  add(...object: any): this;
  remove(...object: any): this;
}
