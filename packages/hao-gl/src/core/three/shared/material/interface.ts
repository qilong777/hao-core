import type { MaterialType } from '@/core/base/material/material.constant';
import type { TextureType } from '@/core/base/material/texture.interface';
import type { Material, Texture } from 'three';

/**
 * 因为 GL 与 GPU 双路径下，coreMaterials 映射的具体材质类不同（一边是经典 Material，一边是 NodeMaterial），
 * 所以这里把材质实例类型放宽到 three 的 Material 基类，避免类型在两侧无法对齐
 */
export type MaterialInstance<_T extends MaterialType = MaterialType> = Material;

export type TextureInstance<_T extends TextureType = TextureType> = Texture;

/** GL/GPU 各自实现的材质构造器映射，统一签名以便共享基类管理 */
export type ICoreMaterialsMap = Record<MaterialType, new (options: any) => Material>;

/** 贴图侧目前只有 Image，二者一致，留出扩展点 */
export type ICoreTexturesMap = Record<TextureType, new () => Texture>;

export abstract class InstanceManager<T, Options, Instance extends Object> {
  protected key2InstanceUsedInfo: Map<
    string,
    {
      key: string;
      count: number;
      instance: Instance;
    }
  > = new Map();

  protected instance2InstanceUsedInfo: WeakMap<
    Instance,
    {
      key: string;
      count: number;
      instance: Instance;
    }
  > = new WeakMap();

  constructor(
    public type: T,
    protected defaultOptions: Options,
  ) {}

  /** 不同的实例个数 */
  get instanceCount() {
    return this.key2InstanceUsedInfo.size;
  }

  get usedCount() {
    let count = 0;
    this.key2InstanceUsedInfo.forEach(materialUsedInfo => {
      count += materialUsedInfo.count;
    });
    return count;
  }

  /**
   * 添加材质对象
   * @param options 材质参数
   * @returns 返回此类型材质对象
   */
  abstract use(options: Options): Instance;

  /**
   * 销毁材质以及材质上的纹理（正常的材质和纹理的销毁应当解耦，多对一关系）
   * @param instance 材质或贴图实例
   */
  abstract unUse(instance: Instance): void;

  getUsedInfoByKey(key: string = '') {
    return this.key2InstanceUsedInfo.get(key);
  }

  setUsedInfoByKey(key: string, usedInfo: { count: number; instance: Instance }) {
    const realUsedInfo = {
      ...usedInfo,
      key,
    };
    this.key2InstanceUsedInfo.set(key, realUsedInfo);
    this.instance2InstanceUsedInfo.set(usedInfo.instance, realUsedInfo);
  }

  deleteUsedInfoByKey(key: string) {
    const instanceUsedInfo = this.getUsedInfoByKey(key);
    if (!instanceUsedInfo) {
      return;
    }
    const instance = instanceUsedInfo?.instance;
    this.disposeInstance(instance);
    this.key2InstanceUsedInfo.delete(key);
    this.instance2InstanceUsedInfo.delete(instance);
  }

  getUsedInfoByInstance(instance: Instance) {
    return this.instance2InstanceUsedInfo.get(instance);
  }

  /** 是否为系统工厂内材质 */
  isInnerInstance(instance: Instance) {
    return !!this.getUsedInfoByInstance(instance);
  }

  /** 清空当前类型的所有实例 */
  dispose() {
    const instanceUsedInfos = [...this.key2InstanceUsedInfo.values()];
    instanceUsedInfos.forEach(usedInfo => {
      this.deleteUsedInfoByKey(usedInfo.key);
    });
  }

  abstract disposeInstance(instance: Instance): void;

  /** 实例创建钩子，便于派生类实现复杂材质（如带宽度的线） */
  abstract createHandler(options: Options): Instance;

  abstract getRealOptions(params: Options): any;

  /** 根据参数计算唯一 key，用于实例缓存 */
  abstract getKey(params: any): string;
}
