/* eslint-disable no-underscore-dangle */
import { LogUtils } from '@/common/utils/log.utils';
import {
  MaterialType,
  ParamsName,
  materialDefaultOptions,
} from '@/core/base/material/material.constant';
import type { IMaterialOptions, IMaterialParams } from '@/core/base/material/material.interface';
import { Color, Texture, type IUniform } from 'three';
import { ThreeUtils } from '../utils/three.utils';
import { InstanceManager, type ICoreMaterialsMap, type MaterialInstance } from './interface';
import { textureManager } from './textureManager';

/** 获取对象叶子节点的 values 数组，用于生成稳定的 key */
function getLeafValues(object: any) {
  if (['string', 'number', 'boolean'].includes(typeof object)) {
    return [object];
  }
  if (object.isColor) {
    return [object.getHex()];
  } else if (object.isTexture) {
    return [object.id];
  }

  const keys = Object.keys(object);
  const res: any[] = [];
  keys.sort().forEach(key => {
    res.push(...getLeafValues(object[key]));
  });
  return res;
}

function transferColor(color: string | number | Color): Color {
  return new Color(color);
}

function transferUniform(uniforms: any): Record<string, IUniform<any>> | undefined {
  if (!uniforms) return undefined;
  const res: Record<string, IUniform<any>> = {};
  for (const key in uniforms) {
    if (Object.prototype.hasOwnProperty.call(uniforms, key)) {
      const element = uniforms[key];
      res[key] = element?.value ? element : { value: element };
    }
  }
  return res;
}

abstract class BaseMaterialInstanceManager<T extends MaterialType> extends InstanceManager<
  T,
  IMaterialOptions<T>,
  MaterialInstance<T>
> {
  colorKeys = ['color'];
  mapKeys = ['map'];
  /** 由具体渲染器侧（GL / GPU）注入对应的材质构造器 */
  protected materialCons: new (options: any) => MaterialInstance<T>;
  constructor(
    type: T,
    defaultOptions: IMaterialOptions<T>,
    materialCons: new (options: any) => MaterialInstance<T>,
  ) {
    super(type, defaultOptions);
    this.materialCons = materialCons;
  }
  use(options: IMaterialOptions<T>) {
    const realOptions = this.getRealOptions(options);
    const key = this.getKey(realOptions);
    const usedInfo = this.getUsedInfoByKey(key);
    if (usedInfo) {
      usedInfo.count += 1;
      return usedInfo.instance;
    }
    const instance = this.createHandler(realOptions);
    this.setUsedInfoByKey(key, {
      count: 1,
      instance,
    });
    return instance;
  }
  unUse(instance: MaterialInstance<T>): void {
    const usedInfo = this.getUsedInfoByInstance(instance);
    if (!usedInfo) {
      LogUtils.warn(`材质uuid为${instance.uuid}属于外部材质，不负责释放`);
      return;
    }
    usedInfo.count -= 1;
    this.unUseTexture(instance);
    if (usedInfo.count <= 0) {
      this.deleteUsedInfoByKey(usedInfo.key);
    }
  }

  unUseTexture(instance: MaterialInstance<T>) {
    if ((instance as any).uniforms) {
      const uniforms = (instance as any).uniforms as Record<string, IUniform<any>>;
      for (const key in uniforms) {
        if (Object.prototype.hasOwnProperty.call(uniforms, key)) {
          const element = uniforms[key];
          if (element.value instanceof Texture) {
            textureManager.unUse(element.value);
          }
        }
      }
    }

    this.mapKeys.forEach(key => {
      (instance as any)[key] && textureManager.unUse((instance as any)[key]);
    });
  }

  disposeInstance(instance: MaterialInstance<T>): void {
    ThreeUtils.disposeMaterial(instance);
  }
  createHandler(options: any) {
    const material = new this.materialCons(options) as MaterialInstance<T>;
    return material;
  }

  getRealOptions(options: IMaterialOptions<T>) {
    const realOptions: any = {};
    for (const key in this.defaultOptions) {
      const interKey = key as keyof IMaterialOptions<T>;
      if (typeof options[interKey] === 'undefined') {
        realOptions[interKey] = this.defaultOptions[interKey];
      } else {
        realOptions[interKey] = options[interKey]!;
      }
    }

    // 透明度兜底：未显式指定 transparent 时，根据 opacity 推断
    if (typeof options.transparent === 'undefined') {
      if (realOptions.opacity < 1) {
        realOptions.transparent = true;
      } else {
        realOptions.transparent = false;
      }
    }

    // 多边形偏移兜底：未显式指定 polygonOffset 时，根据 factor / units 推断
    if (typeof options.polygonOffset === 'undefined') {
      if (realOptions.polygonOffsetFactor === 0 || realOptions.polygonOffsetUnits === 0) {
        realOptions.polygonOffset = false;
      } else {
        realOptions.polygonOffset = true;
      }
    }

    // 颜色值统一为 Color 实例
    this.colorKeys.forEach(key => {
      if (typeof realOptions[key] !== 'undefined') {
        realOptions[key] = transferColor(realOptions[key]);
      }
    });

    // uniforms 统一挂上 value 属性，并把贴图放进 textureManager
    if (realOptions.uniforms) {
      const uniforms = transferUniform(realOptions.uniforms) as Record<string, IUniform<any>>;

      for (const key in uniforms) {
        if (Object.prototype.hasOwnProperty.call(uniforms, key)) {
          const element = uniforms[key];
          if (element.value.useTextureManager) {
            element.value = textureManager.use(element.value);
          }
        }
      }
      realOptions.uniforms = uniforms;
    }

    this.mapKeys.forEach(key => {
      if (realOptions[key]) {
        realOptions[key] = textureManager.use(realOptions[key]);
      }
    });

    return realOptions;
  }

  getKey(options: any): string {
    const values: Array<string | number | boolean> = [];
    ParamsName.forEach(name => {
      const value = (options as any)[name];
      if (!(name in options) || typeof value === 'undefined' || value === null) {
        return;
      }
      if (this.colorKeys.includes(name)) {
        values.push(value.getHex());
      } else if (this.mapKeys.includes(name)) {
        values.push(value.id);
      } else {
        values.push(...getLeafValues(value));
      }
    });
    return values.join('_');
  }
}

class MaterialInstanceManager<T extends MaterialType> extends BaseMaterialInstanceManager<T> {}

class MeshMatCapMaterialInstanceManager<
  T extends MaterialType = MaterialType.MeshMatCap,
> extends BaseMaterialInstanceManager<T> {
  mapKeys = ['matcap', 'bumpMap', 'normalMap', 'displacementMap'];
}

class MeshPbrMaterialInstanceManager<
  T extends MaterialType = MaterialType.MeshPbr,
> extends BaseMaterialInstanceManager<T> {
  colorKeys = ['color', 'emissive', 'sheenColor', 'attenuationColor', 'specularColor'];
  mapKeys = [
    'map',
    'lightMap',
    'aoMap',
    'emissiveMap',
    'bumpMap',
    'normalMap',
    'displacementMap',
    'roughnessMap',
    'metalnessMap',
    'alphaMap',
    'envMap',
    'anisotropyMap',
    'clearcoatMap',
    'clearcoatRoughnessMap',
    'clearcoatNormalMap',
    'iridescenceMap',
    'iridescenceThicknessMap',
    'sheenColorMap',
    'sheenRoughnessMap',
    'transmissionMap',
    'thicknessMap',
    'specularIntensityMap',
    'specularColorMap',
  ];
}

const MaterialType2InstanceManagerMap = {
  [MaterialType.LineBasic]: MaterialInstanceManager,
  [MaterialType.LineDashed]: MaterialInstanceManager,
  [MaterialType.MeshBasic]: MaterialInstanceManager,
  [MaterialType.MeshPhong]: MaterialInstanceManager,
  [MaterialType.MeshMatCap]: MeshMatCapMaterialInstanceManager,
  [MaterialType.MeshPbr]: MeshPbrMaterialInstanceManager,
  [MaterialType.RawShader]: MaterialInstanceManager,
  [MaterialType.LibShader]: MaterialInstanceManager,
  [MaterialType.PavingPhong]: MaterialInstanceManager,
  [MaterialType.PavingBasic]: MaterialInstanceManager,
};

export class MaterialManager {
  private type2InstanceManager = new Map<MaterialType, BaseMaterialInstanceManager<MaterialType>>();
  private instance2InstanceManager = new WeakMap<
    MaterialInstance<MaterialType>,
    BaseMaterialInstanceManager<MaterialType>
  >();

  constructor(coreMaterials: ICoreMaterialsMap) {
    for (const key in materialDefaultOptions) {
      const type = key as MaterialType;
      const Cons = MaterialType2InstanceManagerMap[type];
      const instance = new Cons<typeof type>(
        type,
        materialDefaultOptions[type],
        coreMaterials[type] as new (options: any) => MaterialInstance<typeof type>,
      );
      this.type2InstanceManager.set(type, instance);
    }
  }

  get instanceCount() {
    let count = 0;
    this.type2InstanceManager.forEach(instanceManager => {
      count += instanceManager.instanceCount;
    });
    return count;
  }

  get usedCount() {
    let count = 0;
    this.type2InstanceManager.forEach(instanceManager => {
      count += instanceManager.usedCount;
    });
    return count;
  }

  use<T extends MaterialType>(params: IMaterialParams<T>) {
    const { type, options } = params;
    const instanceManager = this.type2InstanceManager.get(type);
    if (!instanceManager) throw new Error(`材质类型${type}不存在`);
    const material = instanceManager.use(options) as MaterialInstance<T>;
    this.setInstanceManagerByInstance(material, instanceManager);
    return material;
  }

  unUse(instance: MaterialInstance<MaterialType>) {
    const instanceManager = this.instance2InstanceManager.get(instance);
    if (!instanceManager) {
      LogUtils.warn(`材质uuid为${instance.uuid}属于外部材质，不负责释放`);
      return;
    }
    instanceManager.unUse(instance);
    if (!instanceManager.getUsedInfoByInstance(instance)) {
      this.instance2InstanceManager.delete(instance);
    }
  }

  /**
   * 返回基于当前材质对象修改参数后的材质实例（实质是新增）
   * 系统工厂内部材质：通过 unUse + use 保证缓存一致；外部材质允许直接修改
   */
  update<T extends MaterialType>(instance: MaterialInstance<T>, params: IMaterialParams<T>) {
    this.unUse(instance);
    const { type, options } = params;
    const updateOptions = this.getUpdateOptions(instance, options);
    return this.use({ type, options: updateOptions });
  }

  getInstanceManagerByInstance(instance: MaterialInstance<MaterialType>) {
    return this.instance2InstanceManager.get(instance);
  }
  setInstanceManagerByInstance(
    instance: MaterialInstance<MaterialType>,
    instanceManager: BaseMaterialInstanceManager<MaterialType>,
  ) {
    this.instance2InstanceManager.set(instance, instanceManager);
  }
  private getUpdateOptions<T extends MaterialType>(
    material: MaterialInstance<T>,
    options: IMaterialOptions<T>,
  ) {
    const updateOptions: IMaterialOptions<T> = {};
    ParamsName.forEach(key => {
      if (typeof (options as any)[key] === 'undefined') {
        (updateOptions as any)[key] = (material as any)[key];
      } else {
        (updateOptions as any)[key] = (options as any)[key];
      }
    });

    return updateOptions;
  }
}

/** 工厂方法：传入具体的 coreMaterials 映射，得到一个绑定后的 MaterialManager 单例 */
export function createMaterialManager(coreMaterials: ICoreMaterialsMap): MaterialManager {
  return new MaterialManager(coreMaterials);
}

/** 共享的 IMaterialManager 类型：GL/GPU 双侧的 materialManager 都满足该形状 */
export type IMaterialManager = MaterialManager;
