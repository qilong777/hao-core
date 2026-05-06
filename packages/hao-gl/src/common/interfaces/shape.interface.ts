import type { AnchorType } from '../constants/common.constant';
import type { IPoint2D, IPolygon2D } from './common.interface';

export enum ShapeType {
  Polygon = 'Polygon',
  Rect = 'Rect',
  Circle = 'Circle',
}

export interface IPolygonShapeOptions {
  polygon: IPolygon2D;
}

export interface IRectShapeOptions {
  length: number;
  width: number;
  anchorType?: AnchorType;
  /** 原点 */
  position?: IPoint2D;
  rotation?: number;
}

export interface ICircleShapeOptions {
  /** 原点 */
  center?: IPoint2D;
  radius: number;
  /** angle为0，为x轴方向 */
  startAngle?: number;
  endAngle?: number;
  /** 分段数 */
  divisions?: number;
}

export type IShapeOptionsMap = {
  [ShapeType.Polygon]: IPolygonShapeOptions;
  [ShapeType.Rect]: IRectShapeOptions;
  [ShapeType.Circle]: ICircleShapeOptions;
};

export type IShape<T extends ShapeType = ShapeType> = {
  type: T;
  options: IShapeOptionsMap[T];
  holes?: IHole[];
};

export type IHole = Omit<IShape<ShapeType>, 'holes'>;
