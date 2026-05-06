import type { ITransformable } from '@/index';

export interface IObject3DOptions {
  castShadow?: boolean;
  receiveShadow?: boolean;
  renderOrder?: number;
}

export interface IObject3D extends ITransformable {
  add(...object: any): this;
  remove(...object: any): this;
  parent: IObject3D | null;
  castShadow: boolean;
  receiveShadow: boolean;
  setObject3DOptions(options: IObject3DOptions): void;
}

export interface IContainer extends IObject3D {
  dispose(): void;
}

export interface IEntityObject<T> extends IObject3D {
  entityData: T;
  // 展示
  show(): void;
  // 隐藏
  hide(): void;
  setVisible(visible: boolean, ...args: any[]): void;

  // 销毁
  dispose(): void;

  // 更新几何体
  updateGeometry(...args: any[]): void;
  // 更新材质
  updateMaterial(...args: any[]): void;
}
