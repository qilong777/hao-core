import type { IPoint3D, IShape, ShapeType } from '.';

export interface ISphereParams {
  center: IPoint3D;
  radius: number;
  widthSegments?: number;
  heightSegments?: number;
  phiStart?: number;
  phiLength?: number;
  thetaStart?: number;
  thetaLength?: number;
}

export interface IBrep {
  /** 顶点信息 */
  vertices: number[];
  /** 顶点颜色信息 */
  colors?: number[];
  /** 法线信息 */
  normals?: number[];
  /** 顶点索引信息 */
  indices?: number[];
  /** uv信息 */
  uvs?: number[];
  /** 法线贴图需要的数据，不传递就内部计算  */
  tangents?: number[];
}

export interface IPrism {
  /** 高度 */
  height: number;
  /** 截面 */
  section: IShape<ShapeType>;
  /** 是否展示顶面，默认为true */
  top?: boolean;
  /** 是否展示底面，默认为true */
  bottom?: boolean;
}
