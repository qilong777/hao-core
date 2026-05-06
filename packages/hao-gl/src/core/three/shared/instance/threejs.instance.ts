import { LogUtils } from '@/common/utils/log.utils';
import type { IInstance } from '@/core/base/instance/instance.interface';
import type { IPartialPoint3D, ITransformOptions } from '@/index';
import { Euler, type InstancedMesh, Matrix4, type Object3D, Vector3 } from 'three';
import { _euler, _matrix4, _quaternion, _scale, _vec3 } from '../share';

const selfMatrix = new Matrix4();

/** 一个实例（与渲染器无关，只与 InstancedMesh API 交互） */
export class ThreejsInstance implements IInstance {
  position = new Vector3();
  rotation = new Euler();
  scale = new Vector3(1, 1, 1);
  constructor(
    private readonly instancedMesh: InstancedMesh,
    private index: number,
    private parent?: Object3D,
  ) {
    this.updateMatrix();
  }
  dispose() {
    if (this.index === -1) {
      LogUtils.warn('重复释放实例');
      return;
    }
    this.setScale(0);
    (this.instancedMesh as any).deleteInstance(this);
    this.setIndex(-1);
  }

  setIndex(index: number) {
    this.index = index;
  }

  setParent(parent?: Object3D) {
    this.parent = parent;
    this.updateMatrix();
  }

  applyMatrix4(matrix: Matrix4) {
    selfMatrix.compose(this.position, _quaternion.setFromEuler(this.rotation), this.scale);
    selfMatrix.premultiply(matrix);
    selfMatrix.decompose(this.position, _quaternion, this.scale);
    this.rotation.setFromQuaternion(_quaternion);
    this.updateMatrix();
  }

  setPosition(position: IPartialPoint3D) {
    this.position.set(position.x ?? 0, position.y ?? 0, position.z ?? 0);
    this.updateMatrix();
    return this;
  }

  toTranslate(translation: IPartialPoint3D) {
    this.position.set(
      this.position.x + (translation.x ?? 0),
      this.position.y + (translation.y ?? 0),
      this.position.z + (translation.z ?? 0),
    );
    this.updateMatrix();
    return this;
  }

  setRotation(rotation: IPartialPoint3D) {
    this.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
    this.updateMatrix();
    return this;
  }

  toRotate(rotation: IPartialPoint3D) {
    const matrix = _matrix4
      .identity()
      .makeRotationFromEuler(_euler.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0));
    this.applyMatrix4(matrix);
    return this;
  }

  setScale(scale: IPartialPoint3D | number) {
    if (typeof scale === 'number') {
      this.scale.set(scale, scale, scale);
    } else {
      this.scale.set(scale.x ?? 0, scale.y ?? 0, scale.z ?? 0);
    }
    this.updateMatrix();
    return this;
  }

  toScale(scale: IPartialPoint3D | number) {
    const matrix = _matrix4;
    if (typeof scale === 'number') {
      matrix.makeScale(scale, scale, scale);
    } else {
      matrix.makeScale(scale.x ?? 0, scale.y ?? 0, scale.z ?? 0);
    }
    this.applyMatrix4(matrix);
    return this;
  }

  setTransform(transform: ITransformOptions) {
    if (transform.matrix) {
      const matrix = _matrix4.fromArray(transform.matrix);
      matrix.decompose(this.position, _quaternion, this.scale);
      this.rotation.setFromQuaternion(_quaternion);
      this.updateMatrix();
      return this;
    }
    transform.position &&
      this.position.set(
        transform.position.x ?? 0,
        transform.position.y ?? 0,
        transform.position.z ?? 0,
      );
    transform.rotation &&
      this.rotation.set(
        transform.rotation.x ?? 0,
        transform.rotation.y ?? 0,
        transform.rotation.z ?? 0,
      );
    transform.scale &&
      this.scale.set(transform.scale.x ?? 1, transform.scale.y ?? 1, transform.scale.z ?? 1);
    this.updateMatrix();
    return this;
  }

  toTransform(transform: ITransformOptions) {
    if (transform.matrix) {
      this.applyMatrix4(_matrix4.fromArray(transform.matrix));
      return this;
    }
    const position = _vec3;
    const rotation = _euler;
    const scale = _scale;
    transform.position &&
      position.set(transform.position.x ?? 0, transform.position.y ?? 0, transform.position.z ?? 0);
    transform.rotation &&
      rotation.set(transform.rotation.x ?? 0, transform.rotation.y ?? 0, transform.rotation.z ?? 0);
    transform.scale &&
      scale.set(transform.scale.x ?? 1, transform.scale.y ?? 1, transform.scale.z ?? 1);
    const matrix = _matrix4.compose(position, _quaternion.setFromEuler(rotation), scale);
    this.applyMatrix4(matrix);
    return this;
  }

  private updateMatrix() {
    selfMatrix.compose(this.position, _quaternion.setFromEuler(this.rotation), this.scale);
    if (this.parent) {
      this.parent.updateMatrixWorld();
      selfMatrix.premultiply(this.parent.matrixWorld);
    }

    this.instancedMesh.setMatrixAt(this.index, selfMatrix);
    this.instancedMesh.instanceMatrix.needsUpdate = true;
  }
}
