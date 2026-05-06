import type { AttributeKey } from '@/common/constants/attribute.constant';
import type { IBrep, IPrism, ISphereParams } from '@/common/interfaces/geoParams.interface';
import type { IShape, ShapeType } from '@/common/interfaces/shape.interface';
import type {
  IBoundingBox,
  IBoundingSphere,
  IPartialPoint3D,
  IPartialZLine3D,
  ITransformOptions,
  ITypedArray,
} from '@/index';
import type { ColorRepresentation } from 'three';
import type { MaterialType } from '../material/material.constant';
import type { IMaterialOptions, IMaterialParams } from '../material/material.interface';
import type { IObject3D } from '../object/object.interface';

export enum PrimitiveType {
  /** 多段线 */
  PolyLineSegments,
  /** 边缘线，内部使用threejs的EdgeLine合并线的算法 */
  EdgeLineSegments,
  /** brepLineSegments */
  BrepLineSegments,
  /** 形状 */
  ShapeMesh,
  /** 棱柱 */
  PrismMesh,
  /** 球体 */
  SphereMesh,
  /** brepMesh */
  BrepMesh,
  /** 复合几何体mesh */
  CompoundMesh,
}

export interface IUvNormalizeOptions {
  // 根据拿两个轴获取bb
  axis?: 'xy' | 'yx' | 'xz' | 'zx' | 'yz' | 'zy';
  /**
   * 获取归一化的边界的方式
   * AABB: 通过计算AABB获取
   * MaxAABB: 通过计算AABB获取，然后取最大的边作为边界
   * MinAABB: 通过计算AABB获取，然后取最小的边作为边界
   */
  bb?: 'AABB' | 'MaxAABB' | 'MinAABB';
  /** 偏移 */
  translate?: IPartialPoint3D;
}

export interface IBasePrimitiveOptions {
  /** 几何体变化 */
  transform?: ITransformOptions;
  /** uv向量是否要归一化 */
  uvNormalizeOptions?: IUvNormalizeOptions;
  /** 如果启用顶点着色器，几何体所有顶点的颜色 */
  color?: ColorRepresentation;
}

export interface IPolyLinePrimitiveOptions extends IBasePrimitiveOptions {
  lines: IPartialZLine3D[];
}

export interface IShapePrimitiveOptions extends IBasePrimitiveOptions {
  shape: IShape<ShapeType>;
}

export interface IPrismPrimitiveOptions extends IBasePrimitiveOptions {
  prism: IPrism;
}

export interface ISpherePrimitiveOptions extends IBasePrimitiveOptions {
  sphere: ISphereParams;
}

export interface IBrepPrimitiveOptions extends IBasePrimitiveOptions {
  brep: IBrep;
}

export interface ICompoundPrimitiveOptions extends IBasePrimitiveOptions {
  primitives: IPrimitiveParams<PrimitiveType>[];
}

export interface IPrimitiveType2Options {
  [PrimitiveType.PolyLineSegments]: IPolyLinePrimitiveOptions;
  [PrimitiveType.EdgeLineSegments]: IBrepPrimitiveOptions;
  [PrimitiveType.BrepLineSegments]: IBrepPrimitiveOptions;
  [PrimitiveType.ShapeMesh]: IShapePrimitiveOptions;
  [PrimitiveType.PrismMesh]: IPrismPrimitiveOptions;
  [PrimitiveType.SphereMesh]: ISpherePrimitiveOptions;
  [PrimitiveType.BrepMesh]: IBrepPrimitiveOptions;
  [PrimitiveType.CompoundMesh]: ICompoundPrimitiveOptions;
}

export interface IPrimitiveParams<T extends PrimitiveType> {
  type: T;
  options: IPrimitiveType2Options[T];
}

export interface IUpdateMaterialOptions {
  /** 是否用默认值覆盖之前所有的配置项 */
  override?: boolean;
}

export interface IPrimitive extends IObject3D {
  /**
   * 释放内存，调用dispose后请不要再继续使用该实例
   *  */
  dispose(): void;
  /** 更新几何体 */
  updateGeometry(
    params: IPrimitiveParams<PrimitiveType> | IPrimitiveType2Options[PrimitiveType],
  ): void;
  /**
   * 更新材质，更新方式：merge(old, new)
   */
  updateMaterial(
    params: IMaterialParams<MaterialType> | IMaterialOptions<MaterialType>,
    // options?: IUpdateMaterialOptions,
  ): void;

  /** 如果要用到顶点着色器模式，需要给attribute设值, 颜色值0-255 */
  updateAttribute(
    key: AttributeKey,
    array: ITypedArray,
    itemSize: number,
    normalize?: boolean,
  ): void;

  /** 获取brep数据 */
  getBrep(): IBrep;

  /** 获取包围盒 */
  getBoundingBox(): IBoundingBox;

  /** 获取包围球 */
  getBoundingSphere(): IBoundingSphere;

  setVisible(visible: boolean): void;
}

export interface IMeshPrimitive<T extends PrimitiveType = PrimitiveType> extends IPrimitive {
  primitiveParams: IPrimitiveParams<T>;
  materialParams: IMaterialParams;
}

export interface ILineSegmentsPrimitive<
  T extends PrimitiveType = PrimitiveType,
> extends IPrimitive {
  primitiveParams: IPrimitiveParams<T>;
  materialParams: IMaterialParams;
}

export type IPrimitiveType2InstanceTypeMap = {
  [PrimitiveType.PolyLineSegments]: ILineSegmentsPrimitive<PrimitiveType.PolyLineSegments>;
  [PrimitiveType.EdgeLineSegments]: ILineSegmentsPrimitive<PrimitiveType.EdgeLineSegments>;
  [PrimitiveType.BrepLineSegments]: ILineSegmentsPrimitive<PrimitiveType.BrepLineSegments>;
  [PrimitiveType.ShapeMesh]: IMeshPrimitive<PrimitiveType.ShapeMesh>;
  [PrimitiveType.PrismMesh]: IMeshPrimitive<PrimitiveType.PrismMesh>;
  [PrimitiveType.SphereMesh]: IMeshPrimitive<PrimitiveType.SphereMesh>;
  [PrimitiveType.BrepMesh]: IMeshPrimitive<PrimitiveType.BrepMesh>;
  [PrimitiveType.CompoundMesh]: IMeshPrimitive<PrimitiveType.CompoundMesh>;
};

export type IPrimitiveType2Cons<T extends PrimitiveType> = ReturnType<
  () => new (
    primitiveParams: IPrimitiveParams<T>,
    materialParams: IMaterialParams,
  ) => IPrimitiveType2InstanceTypeMap[T]
>;
