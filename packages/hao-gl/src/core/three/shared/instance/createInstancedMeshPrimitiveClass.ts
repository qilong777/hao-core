import type { IInstancedMeshPrimitive } from '@/core/base/instance/instance.interface';
import type {
  AttributeKey,
  IMaterialOptions,
  IMaterialParams,
  IPrimitiveParams,
  IPrimitiveType2Options,
  ITypedArray,
  MaterialType,
  PrimitiveType,
} from '@/index';
import { SinglyLinkedList } from 'singly-linked-list-typed';
import { BufferAttribute, InstancedBufferAttribute, InstancedMesh, Object3D } from 'three';
import { PrimitiveGeoBuilder } from '../geometry/primitiveGeo.builder';
import type { IMaterialManager } from '../material/baseMaterialManager';
import type { MaterialInstance } from '../material/interface';
import { ThreeUtils } from '../utils/three.utils';
import { ThreejsInstance } from './threejs.instance';

/**
 * 由具体渲染器（GL / GPU）注入对应的 materialManager，
 * 返回绑定后的 InstancedMeshPrimitive 类
 */
export function createInstancedMeshPrimitiveClass(materialManager: IMaterialManager) {
  return class InstancedMeshPrimitive<T extends PrimitiveType>
    extends InstancedMesh
    implements IInstancedMeshPrimitive<T>
  {
    /** @internal */
    usedCount = 0;

    /** @internal 存放可以使用的索引 */
    indexCacheList = new SinglyLinkedList<number>();

    /** @internal 存放实例到索引的映射 */
    instance2IndexMap = new Map<ThreejsInstance, number>();

    /** @internal */
    initializeCount: number;

    declare material: MaterialInstance<MaterialType>;
    constructor(
      public primitiveParams: IPrimitiveParams<T>,
      public materialParams: IMaterialParams,
      initializeCount = 10,
    ) {
      super(undefined, undefined, 0);
      this.initializeCount = initializeCount;
      this.init(primitiveParams, materialParams);
      this.updateCount(initializeCount);
    }

    /** @internal */
    init(primitiveParams: IPrimitiveParams<T>, materialParams: IMaterialParams): void {
      this.updateGeometry(primitiveParams);
      this.material = materialManager.use(materialParams);
    }

    public updateGeometry(primitiveParams: IPrimitiveParams<T> | IPrimitiveType2Options[T]): void {
      if (typeof (primitiveParams as IPrimitiveParams<T>).type !== 'undefined') {
        this.primitiveParams = primitiveParams as IPrimitiveParams<T>;
      } else {
        this.primitiveParams.options = primitiveParams as IPrimitiveType2Options[T];
      }
      ThreeUtils.disposeGeometry(this.geometry);
      this.geometry = PrimitiveGeoBuilder.create(this.primitiveParams);
    }

    public updateMaterial(
      materialParams: IMaterialParams<MaterialType> | IMaterialOptions<MaterialType>,
    ): void {
      if (typeof (materialParams as IMaterialParams<MaterialType>).type !== 'undefined') {
        this.materialParams = materialParams as IMaterialParams<MaterialType>;
      } else {
        this.materialParams.options = materialParams as IMaterialOptions<MaterialType>;
      }
      this.material = materialManager.update(
        this.material as MaterialInstance<MaterialType>,
        this.materialParams,
      );
    }

    updateAttribute(key: AttributeKey, array: ITypedArray, itemSize = 3, normalize = false): void {
      const geometry = this.geometry;
      geometry.setAttribute(key, new BufferAttribute(array, itemSize, normalize));
    }

    dispose() {
      super.dispose();
      ThreeUtils.disposeGeometry(this.geometry);
      materialManager.unUse(this.material);
      this.indexCacheList.clear();
      this.instance2IndexMap.clear();
      this.parent?.remove(this);
      return this;
    }

    createInstance(parent?: Object3D) {
      const index = this.getNextIndex();
      this.usedCount++;
      const instance = new ThreejsInstance(this, index, parent);
      this.instance2IndexMap.set(instance, index);
      return instance;
    }

    /**
     * @internal 删除一个实例（由 ThreejsInstance.dispose 内部调用，避免直接使用）
     */
    deleteInstance(instance: ThreejsInstance) {
      const index = this.instance2IndexMap.get(instance);
      if (index === undefined) {
        return;
      }
      this.usedCount--;
      this.indexCacheList.push(index);
      this.instance2IndexMap.delete(instance);

      // 当使用数量小于总数 1/4 且总数大于初始化数量时缩容
      if (this.usedCount <= this.count / 4 && this.count > this.initializeCount) {
        this.updateCount(Math.max(this.count / 2, this.initializeCount));
      }
    }

    /** @internal */
    getNextIndex() {
      if (this.indexCacheList.length <= 0) {
        this.updateCount(this.count * 2);
      }
      const index = this.indexCacheList.head?.value;
      this.indexCacheList.delete(index);
      return Number(index);
    }

    /** @internal */
    updateCount(newCount: number) {
      if (newCount < this.usedCount) {
        throw new Error(`newCount(${newCount}) < usedCount(${this.usedCount})`);
      } else if (newCount === 0) {
        newCount = 10;
      }
      const originCount = this.count;
      this.count = newCount;
      const originMatrixArray = this.instanceMatrix.array;
      const newMatrixArray = new Float32Array(newCount * 16);

      if (newCount > originCount) {
        // 扩容时把原矩阵直接迁移到新数组前段
        newMatrixArray.set(originMatrixArray, 0);
        for (let i = originCount; i < newCount; i++) {
          this.indexCacheList.push(i);
        }
      } else {
        // 缩容时按当前 usedCount 重新排列索引
        let newIndex = 0;
        this.instance2IndexMap.forEach((oldIndex, instance) => {
          instance.setIndex(newIndex);
          this.instance2IndexMap.set(instance, newIndex);
          for (let i = 0; i < 16; i++) {
            newMatrixArray[newIndex * 16 + i] = originMatrixArray[oldIndex * 16 + i];
          }
          newIndex++;
        });
        this.indexCacheList.clear();
        for (let i = this.usedCount; i < newCount; i++) {
          this.indexCacheList.push(i);
        }
      }
      this.instanceMatrix = new InstancedBufferAttribute(newMatrixArray, 16);
    }
  };
}
