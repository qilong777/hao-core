/** 铺法 */
export enum PavingMethod {
  /** 涂抹 */
  Smear = 0,
  /** 连续直铺 */
  ContinueRepeat,
  /** 工字铺 */
  CrossRepeat,
  /** 三六九铺 */
  ThreeSixNineRepeat,
}

/** 铺贴单元类型 */
export enum PavingUnitType {
  Rectangle,
}

/** 起铺点类型 */
export enum PositionType {
  LeftBottom = 0,
  LeftTop,
  RightTop,
  RightBottom,
  Center,
  //** 自定义 */
  Custom,
}
