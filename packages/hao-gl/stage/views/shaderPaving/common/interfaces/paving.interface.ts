import type { IShape, ShapeType } from '@hao/gl';
import type { IPoint2, IPoint3 } from '@hao/math';
import type { IMaterial } from '../../../../common/interfaces';
import type { IEntity, IEntityTag } from '../../../../common/interfaces/model.interface';
import type { SurfaceLocation } from '../../../surface';
import type { PavingMethod, PavingUnitType, PositionType } from '../constants/paving.constant';

export interface ITileUnit {
  /** 形状 */
  shapes: IShape<ShapeType>[];
  /** 材质 */
  material: IMaterial;
}

export interface IRectPavingUnitParams {
  /** 长 */
  length: number;
  /** 宽 */
  width: number;
}

export interface IPavingUnitParams {
  [PavingUnitType.Rectangle]: IRectPavingUnitParams;
}

/**
 * 一个铺贴单元
 */
export interface IPavingUnit<T extends PavingUnitType = PavingUnitType> {
  type: T;

  /** 获取尺寸参数 */
  getSizeParams(): IPavingUnitParams[T];

  /** 设置尺寸参数 */
  setSizeParams(params: IPavingUnitParams[T]): void;

  getTileUnits(): ITileUnit[];
}

export interface IPavingGap {
  /** 缝隙宽度 */
  width: number;
  /** 材质 */
  material: IMaterial;
}

export interface IPavingLocation {
  /** 起铺点类型 */
  type: PositionType;
  /** 起铺点，左下角为0，0 */
  position: IPoint2;
  /** 起铺点偏移 */
  offset: IPoint2;
  /** 旋转角度，存弧度（铺的朝向） */
  rotation: number;

  /** [0-1] */
  center: IPoint2;
}

/** 业务表字段 */
export interface IPavingEntitySO extends IEntityTag {
  /** 户型id */
  houseTypeId: string;
  /** 房间类型 */
  roomType: string;
  /** 材质id */
  materialId: string;
  /** 长度 */
  length: number;
  /** 宽度 */
  width: number;
  /** 厚度 */
  thickness: number;

  /** 缝隙的材质 */
  creviceMaterialId: string;

  /** 面积，getter */
  area: number;

  /** 面位置 */
  facePosition: string;
}

/** 建模字段 */
export interface IPavingEntityMO extends IEntityTag {
  /** 3D位置 */
  position: IPoint3;

  /** 3D旋转 */
  rotation: IPoint3;

  /** 厚度 */
  thickness: number;

  /** 铺贴对象的2D形状,目前只有多边形 */
  shape: IShape;

  /** 铺法 */
  pavingMethod: PavingMethod;

  /** 铺贴单元 */
  pavingUnit: IPavingUnit;

  /** 起铺点 */
  pavingLocation: IPavingLocation;

  /** 缝隙 */
  gap: IPavingGap;

  /** 面位置 */
  surfaceLocation: SurfaceLocation;

  /** 真正重复贴图的信息 */
  repeatTextureInfo?: IRepeatTextureInfo;
}

export interface IPavingEntityDO extends IPavingEntitySO, IPavingEntityMO {}

export interface IPavingEntity extends IPavingEntityDO, IEntity {
  /** 设置铺法 */
  setPavingMethod(type: PavingMethod): void;

  /** 设置起铺点 */
  setPavingLocationType(type: PositionType): void;

  getZOffset(): number | undefined;

  /** 真正重复贴图的信息 */
  repeatTextureInfo?: IRepeatTextureInfo;
}

/** 平铺纹理的信息 */
export interface IRepeatTextureInfo {
  /** 纹理url */
  url: string;
  /** 纹理长度 */
  length: number;
  /** 纹理宽度 */
  width: number;
  /** 平铺纹理的旋转值 */
  rotation: number;
  /** 平铺纹理的中心店（旋转绕的点）[0-1] */
  center: IPoint2;
}
