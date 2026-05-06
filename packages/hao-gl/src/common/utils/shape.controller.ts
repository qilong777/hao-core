import { Point2Utils } from '@hao/math';
import { cloneDeep } from 'lodash-es';
import { ArcCurve } from 'three';
import { PolygonUtils } from '.';
import {
  ShapeType,
  type IPoint2D,
  type IPolygon2D,
  type IShape,
  type IShapeOptionsMap,
} from '../interfaces';
interface IShapePolygonInfo {
  polygon: IPolygon2D;
  holes: IPolygon2D[];
}
function getPolygonByPolygonShape(options: IShapeOptionsMap[ShapeType.Polygon]): IPolygon2D {
  const { polygon } = options;
  return cloneDeep(polygon);
}

function getPolygonByRectShape(options: IShapeOptionsMap[ShapeType.Rect]): IPolygon2D {
  const { length, width, anchorType, position = { x: 0, y: 0 }, rotation = 0 } = options;
  const polygon = PolygonUtils.getRectanglePolygonByLengthAndWidth(length, width, anchorType);
  if (rotation) {
    Point2Utils.rotate(polygon, rotation);
  }
  polygon.forEach(point => {
    point.x += position.x;
    point.y += position.y;
  });
  return polygon;
}

function getPolygonByCircleShape(options: IShapeOptionsMap[ShapeType.Circle]): IPolygon2D {
  const {
    radius,
    startAngle = 0,
    endAngle = Math.PI * 2,
    divisions = 16,
    center = { x: 0, y: 0 },
  } = options;
  const circle = new ArcCurve(center.x, center.y, radius, startAngle, endAngle, false);
  return circle.getPoints(divisions);
}

export class ShapeController {
  private static ShapeType2PolygonGetterFunc = {
    [ShapeType.Polygon]: getPolygonByPolygonShape,
    [ShapeType.Rect]: getPolygonByRectShape,
    [ShapeType.Circle]: getPolygonByCircleShape,
  };

  static getPolygonByShape<T extends ShapeType>(shape: IShape<T>): IPolygon2D {
    const { type, options } = shape;
    const createFunc = this.ShapeType2PolygonGetterFunc[type] as (
      options: IShapeOptionsMap[T],
    ) => IPolygon2D;
    if (createFunc) {
      return createFunc(options);
    }
    return [];
  }

  /**
   * 根据点数组获取 Shape
   * @returns THREE.Shape
   */
  static getShapePolygonInfoByShape<T extends ShapeType>(shape: IShape<T>): IShapePolygonInfo {
    const { holes = [] } = shape;

    const shapeInfo: IShapePolygonInfo = {
      polygon: [],
      holes: [],
    };

    shapeInfo.polygon = this.getPolygonByShape(shape);
    holes.forEach(hole => {
      const holeShape = this.getPolygonByShape(hole);
      shapeInfo.holes.push(holeShape);
    });

    return shapeInfo;
  }

  static translateShape(shape: IShape, offset: IPoint2D): IShape {
    const { type } = shape;
    if (type === ShapeType.Polygon) {
      const { options } = shape as IShape<ShapeType.Polygon>;
      return {
        type,
        options: {
          polygon: options.polygon.map(point => ({
            x: point.x + offset.x,
            y: point.y + offset.y,
          })),
        },
      };
    } else if (type === ShapeType.Rect) {
      const { options } = shape as IShape<ShapeType.Rect>;
      return {
        type,
        options: {
          ...options,
          position: {
            x: options.position?.x ?? 0 + offset.x,
            y: options.position?.y ?? 0 + offset.y,
          },
        },
      };
    } else {
      const { options } = shape as IShape<ShapeType.Circle>;
      return {
        type,
        options: {
          ...options,
          center: {
            x: options.center?.x ?? 0 + offset.x,
            y: options.center?.y ?? 0 + offset.y,
          },
        },
      };
    }
  }

  /**
   * @deprecated 先不要使用，这会把所有的shape都转换成polygon
   */
  static rotateShape(shape: IShape, rotation: number, center: IPoint2D = { x: 0, y: 0 }): IShape {
    const shapeInfo = this.getShapePolygonInfoByShape(shape);

    const { polygon, holes } = shapeInfo;
    [polygon, ...holes].forEach(polygon => {
      Point2Utils.rotateAround(polygon, center, rotation);
    });
    return {
      type: ShapeType.Polygon,
      options: {
        polygon,
      },
      holes: holes.map(hole => ({
        type: ShapeType.Polygon,
        options: {
          polygon: hole,
        },
      })),
    };
  }

  static getArea(shape: IShape): number {
    const shapeInfo = this.getShapePolygonInfoByShape(shape);
    const { polygon, holes } = shapeInfo;
    const area = PolygonUtils.getArea(polygon);
    const holeArea = holes.reduce((sum, hole) => sum + PolygonUtils.getArea(hole), 0);
    return area - holeArea;
  }
}
