/**
 * 创建并获取 three.js 的 Path / Shape / Curve 等
 *
 * 此文件函数返回值为 THREE.Path、THREE.Shape 等
 */

import { ShapeType, type IShape, type IShapeOptionsMap } from '@/common/interfaces/shape.interface';
import { ShapeController } from '@/common/utils/shape.controller';
import { Shape } from 'three';

function createByPolygonShape(options: IShapeOptionsMap[ShapeType.Polygon]): Shape {
  const shape = new Shape();
  const { polygon } = options;
  if (polygon.length < 2) {
    return shape;
  }
  shape.moveTo(polygon[0].x, polygon[0].y);

  for (let i = 1; i < polygon.length; i++) {
    shape.lineTo(polygon[i].x, polygon[i].y);
  }

  return shape;
}

function createByRectShape(options: IShapeOptionsMap[ShapeType.Rect]): Shape {
  const polygon = ShapeController.getPolygonByShape({
    type: ShapeType.Rect,
    options,
  });
  return createByPolygonShape({ polygon });
}

function createByCircleShape(options: IShapeOptionsMap[ShapeType.Circle]): Shape {
  const polygon = ShapeController.getPolygonByShape({
    type: ShapeType.Circle,
    options,
  });
  return createByPolygonShape({
    polygon,
  });
}

export class ShapeBuilder {
  static ShapeType2CreateFunc = {
    [ShapeType.Polygon]: createByPolygonShape,
    [ShapeType.Rect]: createByRectShape,
    [ShapeType.Circle]: createByCircleShape,
  };

  /**
   * 根据点数组获取 Shape
   * @returns THREE.Shape
   */
  static createShape<T extends ShapeType>(shape: IShape<T>): Shape {
    const { type, options, holes = [] } = shape;
    const createFunc = this.ShapeType2CreateFunc[type] as (options: IShapeOptionsMap[T]) => Shape;
    if (createFunc) {
      const shape = createFunc(options);
      holes.forEach(hole => {
        const { type, options } = hole;
        const createHoleFunc = this.ShapeType2CreateFunc[type] as (
          options: IShapeOptionsMap[typeof type],
        ) => Shape;
        const holeShape = createHoleFunc(options);
        shape.holes.push(holeShape);
      });
      return shape;
    }
    return new Shape();
  }

  /**
   * 根据楼板数据获取 shape 数组：单个 shape 内部可能包含洞。
   * 用于解决 three.shape 的洞必须在 shape 内的限制。
   */
  static createShapes(params: IShape<ShapeType>[]): Shape[] {
    return params.map(param => this.createShape(param));
  }
}
