export interface IPoint2D {
  x: number;
  y: number;
}

export interface ILine2D {
  startPoint: IPoint2D;
  endPoint: IPoint2D;
}

export interface IPoint3D {
  x: number;
  y: number;
  z: number;
}

export interface ILine3D {
  startPoint: IPoint3D;
  endPoint: IPoint3D;
}

export type IPartialPoint3D = Partial<IPoint3D>;

export interface IPartialZPoint {
  x: number;
  y: number;
  z?: number;
}

export interface IPartialZLine3D {
  startPoint: IPartialZPoint;
  endPoint: IPartialZPoint;
}

export type IMatrix4Tuple = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface ITransformOptions {
  /** 矩阵4*4的数组，扁平化，
   * 和threejs的Matrix4的数组结构一致
   * 如果有matrix字段，其他字段会忽视
   *  */
  // 16个元素的元组
  matrix?: IMatrix4Tuple;
  /** x,y,z不传默认为0 */
  position?: IPartialPoint3D;
  /** x,y,z不传默认为0 */
  rotation?: IPartialPoint3D;
  /** x,y,z不传默认为1 */
  scale?: IPartialPoint3D;
}

export type IPolygon2D = IPoint2D[];

export type IPolygon3D = IPoint3D[];

export interface ITransformable {
  position: IPoint3D;
  rotation: IPoint3D;
  scale: IPoint3D;
  setPosition: (position: IPartialPoint3D) => this;
  toTranslate: (translation: IPartialPoint3D) => this;

  setRotation: (rotation: IPartialPoint3D) => this;
  toRotate: (rotation: IPartialPoint3D) => this;

  setScale: (scale: IPartialPoint3D | number) => this;
  toScale: (scale: IPartialPoint3D | number) => this;

  setTransform: (transform: ITransformOptions) => this;
  toTransform: (transform: ITransformOptions) => this;
}

export interface IBoundingBox {
  min: IPoint3D;
  max: IPoint3D;
}

export interface IBoundingSphere {
  center: IPoint3D;
  radius: number;
}

export type ITypedArray =
  | Int8Array
  | Uint8Array
  | Uint8ClampedArray
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array
  | Float32Array
  | Float64Array;
