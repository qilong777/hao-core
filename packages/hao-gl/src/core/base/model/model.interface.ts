import type { IObject3D } from '..';

export interface ILoadModelOptions {
  /** 模型的类型 */
  type: ModelType;
  /** 模型地址 */
  url: string;
  /** 加载完的回调 */
  onLoaded?: (model: any) => void;
  /** 模型加载错误回调 */
  onError?: (error: Error) => void;
  /** 进度 */
  onProgress?: (progress: ProgressEvent) => void;
}

export enum ModelType {
  GLTF,
  // GLB,
  // OBJ,
  // FBX,
  // DAE,
}

export interface IModel extends IObject3D {
  modelType: ModelType;
  url: string;
  dispose(): void;
}
