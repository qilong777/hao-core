import type { AttributeKey } from '@/common/constants/attribute.constant';
import type { IBrep } from '@/common/interfaces/geoParams.interface';
import type {
  IBoundingBox,
  IBoundingSphere,
  IMeshPrimitive,
  IObject3D,
  IObject3DOptions,
  IPartialPoint3D,
  IPrimitiveParams,
  IPrimitiveType2Options,
  ITransformOptions,
  ITypedArray,
  PrimitiveType,
} from '@/index';
import { merge } from 'lodash-es';
import { BufferAttribute, Mesh, Object3D } from 'three';
import type { MaterialType } from '@/core/base/material/material.constant';
import type { IMaterialOptions, IMaterialParams } from '@/core/base/material/material.interface';
import { GeoController } from '../geometry/geo.controller';
import { PrimitiveGeoBuilder } from '../geometry/primitiveGeo.builder';
import type { IMaterialManager } from '../material/baseMaterialManager';
import type { MaterialInstance } from '../material/interface';
import { _euler, _matrix4, _quaternion, _scale, _vec3 } from '../share';
import { ThreeUtils } from '../utils/three.utils';

/**
 * 由具体渲染器（GL / GPU）注入对应的 materialManager，
 * 返回绑定后的 MeshPrimitive 类，避免 GL/GPU 各维护一份重复实现
 */
export function createMeshPrimitiveClass(materialManager: IMaterialManager) {
  return class MeshPrimitive<T extends PrimitiveType> extends Mesh implements IMeshPrimitive<T> {
    declare material: MaterialInstance<MaterialType>;
    declare parent: (IObject3D & Object3D) | null;
    constructor(
      public primitiveParams: IPrimitiveParams<T>,
      public materialParams: IMaterialParams,
    ) {
      super();
      this.init(primitiveParams, materialParams);
    }
    setObject3DOptions(options: IObject3DOptions): void {
      merge(this, options);
    }

    /** @internal */
    init(primitiveParams: IPrimitiveParams<T>, materialParams: IMaterialParams): void {
      this.updateGeometry(primitiveParams);
      this.material = materialManager.use(materialParams);
    }

    updateGeometry(primitiveParams: IPrimitiveParams<T> | IPrimitiveType2Options[T]): void {
      if (typeof (primitiveParams as IPrimitiveParams<T>).type !== 'undefined') {
        this.primitiveParams = primitiveParams as IPrimitiveParams<T>;
      } else {
        Object.assign(this.primitiveParams.options, primitiveParams as IPrimitiveType2Options[T]);
      }
      ThreeUtils.disposeGeometry(this.geometry);
      this.geometry = PrimitiveGeoBuilder.create(this.primitiveParams);
      if ((this.materialParams.options as any).normalMap) {
        GeoController.computeTangents(this.geometry);
      }
    }

    updateMaterial(
      materialParams: IMaterialParams<MaterialType> | IMaterialOptions<MaterialType>,
    ): void {
      if (typeof (materialParams as IMaterialParams<MaterialType>).type !== 'undefined') {
        this.materialParams = merge({}, this.materialParams, materialParams);
      } else {
        this.materialParams.options = merge(
          {},
          this.materialParams.options,
          materialParams as IMaterialOptions<MaterialType>,
        );
      }
      this.material = materialManager.update(
        this.material as MaterialInstance<MaterialType>,
        this.materialParams,
      );
    }

    dispose() {
      ThreeUtils.disposeGeometry(this.geometry);
      materialManager.unUse(this.material);
      this.parent?.remove(this);
    }

    updateAttribute(key: AttributeKey, array: ITypedArray, itemSize = 3, normalize = false) {
      const geometry = this.geometry;
      geometry.setAttribute(key, new BufferAttribute(array, itemSize, normalize));
    }

    getBrep(): IBrep {
      return GeoController.getBrep(this.geometry);
    }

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
        position.set(
          transform.position.x ?? 0,
          transform.position.y ?? 0,
          transform.position.z ?? 0,
        );
      transform.rotation &&
        rotation.set(
          transform.rotation.x ?? 0,
          transform.rotation.y ?? 0,
          transform.rotation.z ?? 0,
        );
      transform.scale &&
        scale.set(transform.scale.x ?? 1, transform.scale.y ?? 1, transform.scale.z ?? 1);
      const matrix = _matrix4.compose(position, _quaternion.setFromEuler(rotation), scale);
      this.applyMatrix4(matrix);
      return this;
    }

    setVisible(visible: boolean): void {
      this.visible = visible;
    }

    getBoundingBox(): IBoundingBox {
      if (this.geometry.boundingBox === null) {
        this.geometry.computeBoundingBox();
      }

      const box = this.geometry.boundingBox!.clone();
      box.applyMatrix4(this.matrixWorld);
      return box;
    }
    getBoundingSphere(): IBoundingSphere {
      if (this.geometry.boundingSphere === null) {
        this.geometry.computeBoundingSphere();
      }

      const sphere = this.geometry.boundingSphere!.clone();
      sphere.applyMatrix4(this.matrixWorld);
      return sphere;
    }
  };
}
