import { LogUtils } from '@/common/utils/log.utils';
import { TextureParamsKeys, textureDefaultOptions } from '@/core/base/material/texture.constant';
import {
  TextureType,
  type ITextureOptions,
  type ITextureParams,
} from '@/core/base/material/texture.interface';
import { ImageLoader, Texture } from 'three';
import { ThreeUtils } from '../utils/three.utils';
import { coreTextures } from './coreTextures';
import { InstanceManager, type TextureInstance } from './interface';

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

/** 图片加载器，自带缓存 */
const loader = new ImageLoader();

abstract class BaseTextureInstanceManager<T extends TextureType> extends InstanceManager<
  T,
  ITextureOptions<T>,
  TextureInstance<T>
> {
  constructor(
    type: T,
    defaultOptions: ITextureOptions<T>,
    protected onLoaded: (texture: Texture) => void,
  ) {
    super(type, defaultOptions);
  }
  use(options: ITextureOptions<T>) {
    const key = this.getKey(options);
    const usedInfo = this.getUsedInfoByKey(key);
    if (usedInfo) {
      usedInfo.count += 1;
      return usedInfo.instance;
    }
    const realOptions = this.getRealOptions(options);
    const instance = this.createHandler(realOptions);
    this.setUsedInfoByKey(key, {
      count: 1,
      instance,
    });
    return instance;
  }
  unUse(instance: TextureInstance<T>): void {
    const textureUsedInfo = this.getUsedInfoByInstance(instance);
    if (!textureUsedInfo) {
      LogUtils.warn(`贴图uuid为${instance.uuid}属于外部贴图，贴图工厂不负责释放`);
      return;
    }

    textureUsedInfo.count -= 1;
    if (textureUsedInfo.count <= 0) {
      this.deleteUsedInfoByKey(textureUsedInfo.key);
    }
  }

  disposeInstance(instance: TextureInstance<T>): void {
    ThreeUtils.disposeTexture(instance);
  }
  abstract createHandler(options: ITextureOptions<T>): TextureInstance<T>;

  getRealOptions(options: ITextureOptions<T>) {
    const realOptions: any = {};
    const defaultOptions = textureDefaultOptions[this.type];
    for (const key in defaultOptions) {
      const interKey = key as keyof ITextureOptions<TextureType>;
      if (typeof options[interKey] === 'undefined') {
        realOptions[interKey] = defaultOptions[interKey];
      } else {
        realOptions[interKey] = options[interKey]!;
      }
    }
    return realOptions;
  }

  getKey(options: ITextureOptions<T>): string {
    const realOptions = this.getRealOptions(options);

    const values: Array<string | number | boolean> = [];
    TextureParamsKeys.forEach(name => {
      const value = (realOptions as any)[name];
      if (!(name in realOptions) || typeof value === 'undefined' || value === null) {
        return;
      }
      values.push(...getLeafValues(value));
    });
    return values.join('_');
  }
}

class ImageTextureInstanceManager extends BaseTextureInstanceManager<TextureType.Image> {
  createHandler(options: ITextureOptions<TextureType.Image>) {
    const type = this.type;
    const texture = new coreTextures[type]() as TextureInstance<TextureType.Image>;
    for (const key in options) {
      if (key === 'url') {
        const url = options[key] as string;
        const source = loader.load(
          url,
          () => {
            // 必须在 image 解码完成后再上传 GPU，否则 WebGLRenderer 会报 incomplete
            texture.needsUpdate = true;
            this.onLoaded(texture);
          },
          undefined,
          () => {
            LogUtils.warn(`贴图加载失败: ${url}`);
          },
        );
        texture.image = source;
        continue;
      }
      texture.needsUpdate = true;
      (texture as any)[key] = (options as any)[key];
    }
    return texture;
  }
}

const TextureType2UsedInfoMap = {
  [TextureType.Image]: ImageTextureInstanceManager,
};

export class TextureManager {
  private type2InstanceManager = new Map<TextureType, BaseTextureInstanceManager<TextureType>>();
  private instance2InstanceManager = new WeakMap<
    TextureInstance<TextureType>,
    BaseTextureInstanceManager<TextureType>
  >();
  private loadedCbList: Array<(texture: Texture) => void> = [];

  onTextureLoaded(cb: (texture: Texture) => void) {
    this.loadedCbList.push(cb);
  }

  offTextureLoaded(cb: (texture: Texture) => void) {
    const index = this.loadedCbList.indexOf(cb);
    if (index !== -1) {
      this.loadedCbList.splice(index, 1);
    }
  }

  constructor() {
    for (const key in textureDefaultOptions) {
      const type = key as TextureType;
      const Cons = TextureType2UsedInfoMap[type];
      const instance = new Cons(type, textureDefaultOptions[type], texture => {
        this.loadedCbList.forEach(cb => cb(texture));
      });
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

  use(params: ITextureParams<TextureType> | Texture) {
    if (params instanceof Texture) {
      const texture = params;
      const instanceManager = this.getInstanceManagerByInstance(texture);
      if (!instanceManager) {
        LogUtils.warn('外部贴图不在贴图工厂中，无法使用');
        return texture;
      }
      instanceManager.getUsedInfoByInstance(texture)!.count++;
      return texture;
    } else {
      const { type, options } = params;
      const instanceManager = this.type2InstanceManager.get(type);
      if (!instanceManager) throw new Error(`贴图类型${type}不存在`);
      const texture = instanceManager.use(options);
      this.setInstanceManagerByInstance(texture, instanceManager);
      return texture;
    }
  }

  unUse(texture: TextureInstance<TextureType>) {
    const instanceManager = this.instance2InstanceManager.get(texture);
    if (!instanceManager) {
      LogUtils.warn(`贴图uuid为${texture.uuid}属于外部贴图，贴图工厂不负责释放`);
      return;
    }
    instanceManager.unUse(texture);
    if (!instanceManager.getUsedInfoByInstance(texture)) {
      this.instance2InstanceManager.delete(texture);
    }
  }
  getInstanceManagerByInstance(instance: TextureInstance<TextureType>) {
    return this.instance2InstanceManager.get(instance);
  }
  setInstanceManagerByInstance(
    instance: TextureInstance<TextureType>,
    instanceManager: BaseTextureInstanceManager<TextureType>,
  ) {
    this.instance2InstanceManager.set(instance, instanceManager);
  }
}

/** 贴图无需区分 GL/GPU，暴露单例供两侧共用 */
export const textureManager = new TextureManager();
