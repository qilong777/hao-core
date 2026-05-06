import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ModelType, type ILoadModelOptions, type IModel } from '@/core/base/model/model.interface';
import { ThreejsObject3D } from '../object/threejs.object';
import { ThreeUtils } from '../utils/three.utils';

const gltfLoader = new GLTFLoader();

const modelType2LoaderMap = {
  [ModelType.GLTF]: gltfLoader,
};

export class ThreejsModel extends ThreejsObject3D implements IModel {
  modelType: ModelType;
  url: string;
  constructor(options: ILoadModelOptions) {
    super();
    const { type, url } = options;
    this.modelType = type;
    this.url = url;
    if (type === ModelType.GLTF) {
      this.loadGTLF(options);
    } else {
      throw new Error(`Model type ${type} is not supported.`);
    }
  }

  private loadGTLF(options: ILoadModelOptions) {
    const { url, onLoaded, onError, onProgress } = options;
    const loader = modelType2LoaderMap[ModelType.GLTF];

    loader
      .loadAsync(url, onProgress)
      .then(value => {
        onLoaded && onLoaded(value);
        this.add(value.scene);
      })
      .catch(onError);
  }

  dispose() {
    ThreeUtils.disposeObject3D(this);
    this.parent?.remove(this);
  }
}
