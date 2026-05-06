import type {
  AttributeKey,
  IMaterialParams,
  IPrimitiveParams,
  IPrimitiveType2Options,
  ITransformable,
  ITypedArray,
  MaterialType,
  PrimitiveType,
} from '@/index';

export interface IInstance extends ITransformable {
  dispose(): void;

  setParent(parent?: any): void;
}
export interface IInstancedMeshPrimitive<T extends PrimitiveType> {
  primitiveParams: IPrimitiveParams<T>;

  /** 释放内存 */
  dispose(): void;
  /** 更新几何体 */
  updateGeometry(options: IPrimitiveType2Options[T]): void;
  /** 更新材质 */
  updateMaterial(params: IMaterialParams<MaterialType>): void;

  /** 如果要用到顶点着色器模式，需要给attribute设值, 颜色值0-255 */
  updateAttribute(
    key: AttributeKey,
    array: ITypedArray,
    itemSize: number,
    normalize?: boolean,
  ): void;

  // /** 获取brep数据 */
  // getBrep(): IBrep;

  // /** 获取包围盒 */
  // getBoundingBox(): IBoundingBox;

  // /** 获取包围球 */
  // getBoundingSphere(): IBoundingSphere;

  createInstance(parent?: any): IInstance;
}

export type IPrimitiveType2InstancedMeshPrimitiveCons<T extends PrimitiveType> = ReturnType<
  () => new (
    primitiveParams: IPrimitiveParams<T>,
    materialParams: IMaterialParams,
    initializeCount?: number,
  ) => IInstancedMeshPrimitive<T>
>;
