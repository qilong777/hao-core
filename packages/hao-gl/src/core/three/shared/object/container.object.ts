import type { IContainer } from '@/index';
import { ThreeUtils } from '../utils/three.utils';
import { ThreejsObject3D } from './threejs.object';

export class ThreejsContainerObject extends ThreejsObject3D implements IContainer {
  dispose(): void {
    ThreeUtils.disposeChildren(this);
  }
}
