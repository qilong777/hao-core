# dlz-gL

## Canvas画布

### ICanvas

由于不同gl库的摄像机，场景，渲染器的使用可能不同，画布的具体实现，暂时放倒项目代码中；

我们提供一个接口ICanvas，这里是一些应该实现的通用方法；

```typescript
export interface ICanvas {
  /** 初始化 */
  init(...args: any[]): void;
  /** 渲染一针 */
  render(...args: any[]): void;
  /** 显隐切换 */
  setVisible(visible: boolean): void;

  /** 设置背景色 */
  setBgColor(color: number | string): void;

  /** 获取世界坐标 */
  getWorldPosition(screenPos: IPoint2D): IPoint3D;

  /** 获取屏幕坐标 */
  getScreenPosition(worldPos: IPoint3D): IPoint2D;

  /** 获取世界距离根据屏幕像素 */
  getWorldDistanceByPixel(pixel: number): number;

  /** 销毁 */
  dispose(): void;

  /** 窗口大小变换 */
  resize(width: number, height: number): void;

  /** 设置鼠标样式 */
  setCursor(cursor: string): void;

  /** 获取鼠标样式 */
  getCursor(): string;

  addObject(...args: IObject3D[]): void;
}

```





### ThreejsCanvas

同时，我们也写了个针对Threejs的画布基类；里面只提供最基本的三个要素，摄像机，场景，渲染器；

基类中不在提供raycaster和controls；raycaster应该和3D选择器一起绑定；controls可以放在ThreejsCanvas的派生类中，或者单独有个地方组合canvas和controls的使用



## 模型

### IObject3D

最基本的基类，目前继承Threejs的Object3D；

因此会存在一些问题，Object3D中的部分方法或属性是和框架绑定的；

其中没用到过的有onBeforeRender、onAfterRender、layer属性等等；

**其中用到的有raycast方法，该方法与Raycaster耦合、等等；**

因此后续考虑更多的是如何把这些用到或者即将用到的方法或属性和Threejs框架解耦；





### IPrimitive

图元接口，最基本的模型；提供对应的几何体参数以及材质参数即可得到对应的图元；

几何体参数依赖于不同的图元实现；基本接口如下：

```ts
export interface IPrimitive extends IObject3D {
    /** 初始化 */
    init(...args: any[]): void;
    /** 释放内存 */
    dispose(): void;
    /** 更新几何体 */
    updateGeometry(...args: any[]): void;
    /** 更新材质 */
    updateMaterial(params: IMaterialOptions<InternalMaterialsType>): void;

    /** 如果要用到顶点着色器模式，需要给attribute设值 */
    setVertexColors(colors: number[]): void;
    
    ** 获取brep数据 */
    getBrep(): IBrep;
  }

```



材质参数参考之前的materialFactroy，基于threejs的材质参数实现，参数列表入库

```typescript
interface IBaseDefaultOptions {
  /** 颜色 */
  color: ColorRepresentation;
  /** 透明度 */
  opacity: number;
  /** 是否透明 */
  transparent: boolean;
  /** 渲染的面 */
  side: Side;
  /** 是否根据color的attribute获取颜色（两点Color插值获取） */
  vertexColors: boolean;
  /** 纹理id */
  mapId: number;

  /** 是否启用偏移 */
  polygonOffset: boolean;
  /** 偏移系数 */
  polygonOffsetFactor: number;
  /** 偏移单位 */
  polygonOffsetUnits: number;
  /** 是否开启深度测试 */
  depthTest: boolean;
  /** 是否开启深度写入 */
  depthWrite: boolean;
}

/** 根据不同的材质类型加入不同的属性 */
export const materialDefaultOptions = {
  [InternalMaterialsType.LINE_BASIC]: BaseDefaultOptions,
  [InternalMaterialsType.LINE_DASHED]: {
    ...BaseDefaultOptions,
    dashSize: 3,
    gapSize: 1,
    scale: 1,
  },
  [InternalMaterialsType.MESH_BASIC]: BaseDefaultOptions,
  [InternalMaterialsType.MESH_PHONG]: {
    ...BaseDefaultOptions,
    specular: 0x111111,
  },
  // [InternalMaterialsType.POINTS]: {
  //   ...BaseDefaultOptions,
  //   size: 1,
  // },
};


```



#### ILineSegmentsPrimitive

线段图元

##### IPolyLineSegmentsPrimitive

多段线图元，相关接口如下：

```ts
export interface IPartialZPoint {
  x: number;
  y: number;
  z?: number;
}

export interface IPartialZLine3D {
  startPoint: IPartialZPoint;
  endPoint: IPartialZPoint;
}

```

##### IEdgeLineSegmentsPrimitive



#### IMeshPrimitive

网格图元

##### IShapeMeshPrimitive

2D形状图元，生成在XOY面上，通过position，rotation改变位置，相关接口如下：

```typescript
 export enum ShapeType {
  Polygon = 'Polygon',
  Rect = 'Rect',
  Circle = 'Circle',
}

export interface IPolygonShapeParams {
  polygon: IPolygon2D;
}

export interface IRectShapeParams {
  length: number;
  width: number;
  anchorType?: AnchorType;
}

export interface ICircleShapeParams {
  radius: number;
  /** angle为0，为x轴方向 */
  startAngle?: number;
  endAngle?: number;
  divisions?: number;
}

export type IShapeParamsMap = {
  [ShapeType.Polygon]: IPolygonShapeParams;
  [ShapeType.Rect]: IRectShapeParams;
  [ShapeType.Circle]: ICircleShapeParams;
};

export type IShape<T extends ShapeType> = {
  type: T;
  params: IShapeParamsMap[T];
  holes?: Omit<IShape<ShapeType>, 'holes'>[];
};

```





##### IPrismMeshPrimitive

棱柱体图元，相关接口如下：

```ts
export interface IPrismPrimitive extends IMeshPrimitive {
    prism: IPrism;
    updateGeometry(prism: IPrism): void;
  }
```







##### IBrepMeshPrimitive







##### ICompoundMeshPrimitive





### IModel

