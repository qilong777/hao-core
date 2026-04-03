/**
 * 两个点相加
 * @param p1 点1
 * @param p2 点2
 * @returns 相加结果
 */
declare function add(p1: IPoint2, p2: IPoint2): IPoint2;

/**
 * 点加上一个数
 * @param p 点
 * @param value 数值
 * @returns 相加结果
 */
declare function addScalar(p: IPoint2, value: number): {
    x: number;
    y: number;
};

/**
 * 计算点（向量）的角度
 * @param p 点
 * @returns 角度 [0, 2PI]
 */
declare function angle(p: IPoint2): number;

/**
 * 计算直线的角度
 * @param line 直线
 * @returns 角度 [0, 2PI]
 */
declare function angle_2(line: ILine2): number;

/**
 * 计算线段的角度
 * @param start 起始点
 * @param end 结束点
 * @returns 角度 [0, 2PI]
 */
declare function angleByLine(start: IPoint2, end: IPoint2): number;

/**
 * 计算p0p1p2的夹角
 * @param p0 点0
 * @param p1 点1
 * @param p2 点2
 * @returns 角度 [0, PI]
 */
declare function angleByPoints(p0: IPoint2, p1: IPoint2, p2: IPoint2): number;

/**
 * 计算两个点（向量）的夹角
 * @param p1 点1
 * @param p2 点2
 * @returns 角度 [0, PI]
 */
declare function angleTo(p1: IPoint2, p2: IPoint2): number;

/**
 * 计算两条直线的夹角
 * @param line1 直线1
 * @param line2 直线2
 * @returns 角度 [0, PI]
 */
declare function angleTo_2(line1: ILine2, line2: ILine2): number;

/**
 * 计算多边形面积
 * @param poly 多边形
 * @returns 面积
 */
declare function area(poly: IPoint2[]): number;

declare function box2(points: IPoint2[]): IBox2;

/**
 * 计算线段的包围盒
 * @param line 直线
 * @returns 包围盒
 */
declare function box2_2(line: ILine2): IBox2;

/**
 * 将一个数字钳制在指定范围内
 * @param value 需要钳制的值
 * @param min 最小值
 * @param max 最大值
 * @returns 钳制后的值
 */
declare function clamp(value: number, min: number, max: number): number;

/**
 * 克隆一个点（浅克隆）
 * @param p 点
 * @returns 克隆结果
 */
declare function clone(p: IPoint2): {
    x: number;
    y: number;
};

/**
 * 克隆一条线
 * @param line 线
 * @returns 克隆结果
 */
declare function clone_2(line: ILine2): ILine2;

/**
 * 创建一个点
 * @param x x坐标
 * @param y y坐标
 * @returns 创建结果
 */
declare function create(x?: number, y?: number): IPoint2;

/**
 * 创建一条直线
 * @param startPoint 起始点
 * @param endPoint 结束点
 * @returns 直线
 */
declare function create_2(startPoint: IPoint2, endPoint: IPoint2): ILine2;

/**
 * 通过角度和长度创建一个点
 * @param angle 角度
 * @param length 长度
 * @returns 创建结果
 */
declare function createBy(angle?: number, length?: number): IPoint2;

/**
 * 计算两个点的叉积
 * @param p1 点1
 * @param p2 点2
 * @returns 叉积
 */
declare function cross(p1: IPoint2, p2: IPoint2): number;

/**
 * 将角度转换为弧度
 * @param degrees 角度
 * @returns 弧度
 */
declare function degToRad(degrees: number): number;

/**
 * 计算两点之间的距离
 * @param p1 点1
 * @param p2 点2
 * @returns 距离
 */
declare function distance(p1: IPoint2, p2: IPoint2): number;

/**
 * 计算直线到点的距离
 * @param line 直线
 * @param p 点
 * @returns 距离
 */
declare function distanceToPoint(line: ILine2, p: IPoint2): number;

/**
 * 计算两个点的点积
 * @param p1 点1
 * @param p2 点2
 * @returns 点积
 */
declare function dot(p1: IPoint2, p2: IPoint2): number;

/**
 * 判断两个数是否相等
 * @param a 要比较的第一个数
 * @param b 要比较的第二个数
 * @param epsilon 误差（数值大小）
 * @returns 判断结果
 */
declare function equals(a: number, b: number, epsilon?: number): boolean;

/**
 * 判断两个点是否相等
 * @param p1 点1
 * @param p2 点2
 * @param epsilon 误差（每个分量误差大小）
 * @returns 判断结果
 */
declare function equals_2(p1: IPoint2, p2: IPoint2, epsilon?: number): boolean;

/**
 * 计算两个数的欧几里得模(n % m)
 * @param n 被模的数
 * @param m 模数
 * @returns 模
 */
declare function euclideanModulo(n: number, m: number): number;

/**
 * 计算点在直线上的垂足
 * @param line 直线
 * @param p 点
 * @returns 垂足
 */
declare function footPoint(line: ILine2, p: IPoint2): IPoint2;

export declare interface IBox2 {
    min: IPoint2;
    max: IPoint2;
}

export declare interface ILine2 {
    startPoint: IPoint2;
    endPoint: IPoint2;
}

/**
 * 计算两条直线的交点
 * @param line1 直线1
 * @param line2 直线2
 * @returns 交点
 */
declare function intersection(line1: ILine2, line2: ILine2): IPoint2 | null;

/**
 * 计算直线和线段的交点
 * @param line 直线
 * @param segment 线段
 * @returns 交点
 */
declare function intersectionLineSegment(line: ILine2, segment: ILine2): IPoint2 | null;

/**
 * 计算两条线段的交点
 * @param segment1 线段1
 * @param segment2 线段2
 * @returns 交点
 */
declare function intersectionSegments(segment1: ILine2, segment2: ILine2): IPoint2 | null;

export declare interface IPoint2 {
    x: number;
    y: number;
}

/**
 * 判断点是否在包围盒内
 * @param p 点
 * @param box 包围盒
 * @param epsilon 误差（距离）
 * @returns 判断结果
 */
declare function isInBox(p: IPoint2, box: IBox2, epsilon?: number): boolean;

/**
 * 判断点是否在多边形内
 * @param p 点
 * @param poly 多边形
 * @param option 配置参数
 * - option.side：边界配置
 * - option.side.allowed：在边上是否计入
 * - option.side.epsilon：误差值（点到边的距离）
 * - option.handle：处理函数
 * @returns 判断结果
 */
declare function isInPolygon(p: IPoint2, poly: IPoint2[], option?: {
    side?: {
        allowed?: boolean;
        epsilon?: number;
    };
    handle?: 'ray' | 'angle';
}): boolean;

/**
 * 判断点是否在多边形内（边界情况判断不准确）
 * @param p 点
 * @param poly 多边形
 * @returns 判断结果
 */
declare function isInPolygonAngle(p: IPoint2, poly: IPoint2[]): boolean;

/**
 * 判断点是否在多边形内（边界情况判断不准确）
 * 相比角度法较快，但存在续线的情况下不准确
 * @param p 点
 * @param poly 多边形
 * @returns 判断结果
 */
declare function isInPolygonRay(p: IPoint2, poly: IPoint2[]): boolean;

/**
 * 判断一个数是否在一个区间内 [min, max]
 * @param x 要判断的数
 * @param min 最小值
 * @param max 最大值
 * @param epsilon 误差（数值大小）
 * @returns 判断结果
 */
declare function isInRange(x: number, min: number, max: number, epsilon?: number): boolean;

/**
 * 判断点是否在直线上
 * @param p 点
 * @param start 线段起始点
 * @param end 线段结束点
 * @param epsilon 误差（距离）
 * @returns 判断结果
 */
declare function isOnLine(p: IPoint2, start: IPoint2, end: IPoint2, epsilon?: number): boolean;

/**
 * 判断点是否在多边形的边上
 * @param p 点
 * @param poly 多边形
 * @returns 判断结果
 */
declare function isOnPolygon(p: IPoint2, poly: IPoint2[], epsilon?: number): boolean;

/**
 * 判断点是否在线段上
 * @param p 点
 * @param start 线段起始点
 * @param end 线段结束点
 * @param epsilon 误差（距离）
 * @returns 判断结果
 */
declare function isOnSegment(p: IPoint2, start: IPoint2, end: IPoint2, epsilon?: number): boolean;

/**
 * 判断两个点是否同向
 * @param p1 点1
 * @param p2 点2
 * @returns 判断结果
 */
declare function isSameDirection(p1: IPoint2, p2: IPoint2): boolean;

export declare interface IVector2 {
    x: number;
    y: number;
}

export declare interface IVector3 {
    x: number;
    y: number;
    z: number;
}

export declare interface IVector4 {
    x: number;
    y: number;
    z: number;
    w: number;
}

/**
 * 计算线段长度
 * @param line 线段
 * @returns 长度
 */
declare function length_2(line: ILine2): number;

/**
 * 计算两个数值之间的插值
 * @param a 数值a
 * @param b 数值b
 * @param alpha 插值因子
 * @returns 插值结果
 */
declare function lerp(a: number, b: number, alpha: number): number;

/**
 * 计算两点之间的插值点
 * @param p1 点1
 * @param p2 点2
 * @param alpha 插值因子
 * @returns 插值点
 */
declare function lerp_2(p1: IPoint2, p2: IPoint2, alpha: number): IPoint2;

declare namespace Line2Utils {
    export {
        angle_2 as angle,
        angleTo_2 as angleTo,
        box2_2 as box2,
        clone_2 as clone,
        create_2 as create,
        distanceToPoint,
        footPoint,
        intersection,
        intersectionSegments,
        intersectionLineSegment,
        length_2 as length,
        midpoint_2 as midpoint,
        toArray_2 as toArray,
        toPoint2,
        toVector2_2 as toVector2
    }
}
export { Line2Utils }

declare namespace MathUtils {
    export {
        clamp,
        degToRad,
        equals,
        euclideanModulo,
        isInRange,
        lerp,
        radToDeg,
        randInt,
        randFloat,
        randFloatSpread
    }
}
export { MathUtils }

export declare class Matrix3 {
    elements: number[];
    constructor();
    set(n11: number, n12: number, n13: number, n21: number, n22: number, n23: number, n31: number, n32: number, n33: number): this;
    identity(): this;
    copy(m: Matrix3): this;
    setFromMatrix4(m: Matrix4): this;
    multiply(m: Matrix3): this;
    premultiply(m: Matrix3): this;
    multiplyMatrices(a: Matrix3, b: Matrix3): this;
    multiplyScalar(s: number): this;
    determinant(): number;
    invert(): this;
    transpose(): this;
    getNormalMatrix(matrix4: Matrix4): this;
    transposeIntoArray(r: number[]): this;
    scale(sx: number, sy: number): this;
    rotate(theta: number): this;
    translate(tx: number, ty: number): this;
    equals(matrix: Matrix3): boolean;
    fromArray(array: number[], offset?: number): this;
    toArray(array?: number[], offset?: number): number[];
    clone(): Matrix3;
}

export declare class Matrix4 {
    elements: number[];
    constructor();
    set(n11: number, n12: number, n13: number, n14: number, n21: number, n22: number, n23: number, n24: number, n31: number, n32: number, n33: number, n34: number, n41: number, n42: number, n43: number, n44: number): this;
    identity(): this;
    clone(): Matrix4;
    copy(m: Matrix4): this;
    copyPosition(m: Matrix4): this;
    setFromMatrix3(m: Matrix3): this;
    multiply(m: Matrix4): this;
    premultiply(m: Matrix4): this;
    multiplyMatrices(a: Matrix4, b: Matrix4): this;
    multiplyScalar(s: number): this;
    determinant(): number;
    transpose(): this;
    setPosition(x: number, y: number, z: number): this;
    invert(): this;
    scale(v: IVector3): this;
    makeTranslation(x: number, y: number, z: number): this;
    makeRotationX(theta: number): this;
    makeRotationY(theta: number): this;
    makeRotationZ(theta: number): this;
    makeRotationAxis(axis: IVector3, angle: number): this;
    makeScale(x: number, y: number, z: number): this;
    compose(position: IVector3, quaternion: IVector3 & {
        w?: number;
    }, scale: IVector3): this;
    equals(matrix: Matrix4): boolean;
    fromArray(array: number[], offset?: number): this;
    toArray(array?: number[], offset?: number): number[];
}

/**
 * 计算两点的中点
 * @param p1 点1
 * @param p2 点2
 * @returns 中点
 */
declare function midpoint(p1: IPoint2, p2: IPoint2): IPoint2;

/**
 * 计算线段的中点
 * @param line 线段
 * @returns 中点
 */
declare function midpoint_2(line: ILine2): IPoint2;

declare namespace Point2Utils {
    export {
        add,
        addScalar,
        angle,
        angleTo,
        angleByLine,
        angleByPoints,
        area,
        box2,
        clone,
        create,
        createBy,
        cross,
        distance,
        dot,
        equals_2 as equals,
        isInBox,
        isInPolygonAngle,
        isInPolygonRay,
        isInPolygon,
        isOnLine,
        isOnSegment,
        isOnPolygon,
        isSameDirection,
        lerp_2 as lerp,
        midpoint,
        rotateAround,
        rotate,
        set,
        setScalar,
        sub,
        subScalar,
        toArray,
        toVector2,
        toVector2ByLine
    }
}
export { Point2Utils }

/**
 * 弧度转角度
 * @param radians 弧度
 * @returns 角度
 */
declare function radToDeg(radians: number): number;

/**
 * 生成指定范围内的随机浮点数
 * @param min 最小值（包含）
 * @param max 最大值（不包含）
 * @returns 随机浮点数 [min, max)
 */
declare function randFloat(min: number, max: number): number;

/**
 * 生成指定范围内的随机浮点数
 * @param range 范围
 * @returns 随机浮点数 [-range/2, range/2)
 */
declare function randFloatSpread(range: number): number;

/**
 * 生成指定范围内的随机整数
 * @param min 最小值（包含）
 * @param max 最大值（包含）
 * @returns 随机整数 [min, max]
 */
declare function randInt(min: number, max: number): number;

/**
 * 绕着原点旋转
 * @param points 需要旋转的点集
 * @param angle 旋转角度
 */
declare function rotate(points: IPoint2[], angle: number): void;

/**
 * 绕着某个点旋转
 * @param points 需要旋转的点集
 * @param center 旋转中心
 * @param angle 旋转角度
 */
declare function rotateAround(points: IPoint2[], center: IPoint2, angle: number): void;

/**
 * 设置点的值
 * @param p 点
 * @param p1 赋值的点
 */
declare function set(p: IPoint2, p1: IPoint2): void;

/**
 * 设置点的值
 * @param p 点
 * @param value 值
 */
declare function setScalar(p: IPoint2, value: number): void;

/**
 * 两个点相减
 * @param p1 点1
 * @param p2 点2
 * @returns 相减结果
 */
declare function sub(p1: IPoint2, p2: IPoint2): IPoint2;

/**
 * 点减去一个数
 * @param p 点
 * @param value 数值
 * @returns 相减结果
 */
declare function subScalar(p: IPoint2, value: number): {
    x: number;
    y: number;
};

/**
 * 将点转换为数组
 * @param p 点
 * @returns 数组
 */
declare function toArray(p: IPoint2): [number, number];

/**
 * 将线段转换为数组
 * @param line 线段
 * @returns 数组
 */
declare function toArray_2(line: ILine2): [IPoint2, IPoint2];

/**
 * 将线段转换为点（向量）
 * @param line 线段
 * @returns 点
 */
declare function toPoint2(line: ILine2): IPoint2;

/**
 * 转换为Vector2
 * @param p 点
 * @returns Vector2
 */
declare function toVector2(p: IPoint2): Vector2;

/**
 * 转换为Vector2
 * @param line 线
 * @returns Vector2
 */
declare function toVector2_2(line: ILine2): Vector2;

/**
 * 线段p1p2转换为Vector2
 * @param start 起始点
 * @param end 结束点
 * @returns Vector2
 */
declare function toVector2ByLine(start: IPoint2, end: IPoint2): Vector2;

export declare class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    static create(v?: IVector2): Vector2;
    set(x: number, y: number): this;
    setScalar(scalar: number): this;
    setX(x: number): this;
    setY(y: number): this;
    clone(): Vector2;
    copy(v: IVector2): this;
    add(v: IVector2): this;
    addScalar(s: number): this;
    addVectors(a: IVector2, b: IVector2): this;
    addScaledVector(v: IVector2, s: number): this;
    sub(v: IVector2): this;
    subScalar(s: number): this;
    subVectors(a: IVector2, b: IVector2): this;
    multiply(v: IVector2): this;
    multiplyScalar(scalar: number): this;
    divide(v: IVector2): this;
    divideScalar(scalar: number): this;
    applyMatrix3(m: Matrix3): this;
    min(v: IVector2): this;
    max(v: IVector2): this;
    clamp(min: IVector2, max: IVector2): this;
    clampScalar(minVal: number, maxVal: number): this;
    clampLength(min: number, max: number): this;
    floor(): this;
    ceil(): this;
    round(): this;
    roundToZero(): this;
    negate(): this;
    dot(v: IVector2): number;
    cross(v: IVector2): number;
    projectOnVector(v: IVector2): Vector2;
    angleTo(v: IVector2): number;
    lengthSq(): number;
    length(): number;
    manhattanLength(): number;
    normalize(): this;
    angle(): number;
    distanceTo(v: IVector2): number;
    distanceToSquared(v: IVector2): number;
    manhattanDistanceTo(v: IVector2): number;
    setLength(length: number): this;
    lerp(v: IVector2, alpha: number): this;
    lerpVectors(v1: IVector2, v2: IVector2, alpha: number): this;
    equals(v: IVector2, epsilon?: number): boolean;
    fromArray(array: number[], offset?: number): this;
    toArray(array?: number[], offset?: number): number[];
    toObject(): {
        x: number;
        y: number;
    };
    rotateAround(center: IVector2, angle: number): this;
    rotate(angle: number): this;
    random(): this;
}

export declare class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    static create(v?: IVector3): Vector3;
    set(x: number, y: number, z: number): this;
    setScalar(scalar: number): this;
    setX(x: number): this;
    setY(y: number): this;
    setZ(z: number): this;
    clone(): Vector3;
    copy(v: IVector3): this;
    add(v: IVector3): this;
    addScalar(s: number): this;
    addVectors(a: IVector3, b: IVector3): this;
    addScaledVector(v: IVector3, s: number): this;
    sub(v: IVector3): this;
    subScalar(s: number): this;
    subVectors(a: IVector3, b: IVector3): this;
    multiply(v: IVector3): this;
    multiplyScalar(scalar: number): this;
    multiplyVectors(a: IVector3, b: IVector3): this;
    applyMatrix3(m: Matrix3): this;
    applyMatrix4(m: Matrix4): this;
    applyQuaternion(q: Vector4): this;
    transformDirection(m: Matrix4): this;
    divide(v: IVector3): this;
    divideScalar(scalar: number): this;
    min(v: IVector3): this;
    max(v: IVector3): this;
    clamp(min: IVector3, max: IVector3): this;
    clampScalar(minVal: number, maxVal: number): this;
    clampLength(min: number, max: number): this;
    floor(): this;
    ceil(): this;
    round(): this;
    roundToZero(): this;
    negate(): this;
    dot(v: IVector3): number;
    lengthSq(): number;
    length(): number;
    manhattanLength(): number;
    normalize(): this;
    setLength(length: number): this;
    lerp(v: IVector3, alpha: number): this;
    lerpVectors(v1: IVector3, v2: IVector3, alpha: number): this;
    cross(v: IVector3): this;
    crossVectors(a: IVector3, b: IVector3): this;
    projectOnVector(v: IVector3): Vector3;
    projectOnPlane(planeNormal: IVector3): this;
    reflect(normal: IVector3): this;
    angleTo(v: IVector3): number;
    distanceTo(v: IVector3): number;
    distanceToSquared(v: IVector3): number;
    manhattanDistanceTo(v: IVector3): number;
    equals(v: IVector3, epsilon?: number): boolean;
    fromArray(array: number[], offset?: number): this;
    toArray(array?: number[], offset?: number): number[];
    toObject(): {
        x: number;
        y: number;
        z: number;
    };
    random(): this;
}

export declare class Vector4 {
    x: number;
    y: number;
    z: number;
    w: number;
    constructor(x?: number, y?: number, z?: number, w?: number);
    static create(v?: IVector4): Vector4;
    set(x: number, y: number, z: number, w: number): this;
    setScalar(scalar: number): this;
    setX(x: number): this;
    setY(y: number): this;
    setZ(z: number): this;
    setW(w: number): this;
    clone(): Vector4;
    copy(v: IVector4): this;
    add(v: IVector4): this;
    addScalar(s: number): this;
    addVectors(a: IVector4, b: IVector4): this;
    addScaledVector(v: IVector4, s: number): this;
    sub(v: IVector4): this;
    subScalar(s: number): this;
    subVectors(a: IVector4, b: IVector4): this;
    multiply(v: IVector4): this;
    multiplyScalar(scalar: number): this;
    applyMatrix4(m: Matrix4): this;
    divideScalar(scalar: number): this;
    min(v: IVector4): this;
    max(v: IVector4): this;
    clamp(min: IVector4, max: IVector4): this;
    clampScalar(minVal: number, maxVal: number): this;
    clampLength(min: number, max: number): this;
    floor(): this;
    ceil(): this;
    round(): this;
    roundToZero(): this;
    negate(): this;
    dot(v: IVector4): number;
    lengthSq(): number;
    length(): number;
    manhattanLength(): number;
    normalize(): this;
    setLength(length: number): this;
    lerp(v: IVector4, alpha: number): this;
    lerpVectors(v1: IVector4, v2: IVector4, alpha: number): this;
    equals(v: IVector4, epsilon?: number): boolean;
    fromArray(array: number[], offset?: number): this;
    toArray(array?: number[], offset?: number): number[];
    toObject(): {
        x: number;
        y: number;
        z: number;
        w: number;
    };
    random(): this;
}

export { }
