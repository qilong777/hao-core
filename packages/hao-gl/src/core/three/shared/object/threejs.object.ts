import type { IObject3D, IObject3DOptions, IPartialPoint3D, ITransformOptions } from '@/index';
import { merge } from 'lodash-es';
import { Object3D } from 'three';
import { _euler, _matrix4, _quaternion, _scale, _vec3 } from '../share';

export class ThreejsObject3D extends Object3D implements IObject3D {
  declare parent: (IObject3D & Object3D) | null;

  setPosition(position: IPartialPoint3D) {
    this.position.set(position.x ?? 0, position.y ?? 0, position.z ?? 0);
    return this;
  }

  toTranslate(translation: IPartialPoint3D) {
    this.position.set(
      this.position.x + (translation.x ?? 0),
      this.position.y + (translation.y ?? 0),
      this.position.z + (translation.z ?? 0),
    );
    return this;
  }

  setRotation(rotation: IPartialPoint3D) {
    this.rotation.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0);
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
      matrix.decompose(this.position, this.quaternion, this.scale);
      return this;
    }
    transform.position && this.setPosition(transform.position);
    transform.rotation && this.setRotation(transform.rotation);
    transform.scale && this.setScale(transform.scale);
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

  setObject3DOptions(options: IObject3DOptions): void {
    merge(this, options);
  }
}
