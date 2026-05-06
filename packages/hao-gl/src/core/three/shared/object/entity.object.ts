import type { IEntityObject } from '@/index';
import { ThreejsObject3D } from './threejs.object';

export abstract class ThreejsEntityObject<T> extends ThreejsObject3D implements IEntityObject<T> {
  // 实体数据
  public entityData!: T;
  constructor(entityData: T) {
    super();
    if (entityData) {
      this.entityData = entityData;
    }
  }

  abstract dispose(): void;

  abstract updateGeometry(...args: any[]): void;

  abstract updateMaterial(...args: any[]): void;

  show() {
    this.visible = true;
  }

  hide() {
    this.visible = false;
  }

  setVisible(visible: boolean): void {
    visible ? this.show() : this.hide();
  }
}
