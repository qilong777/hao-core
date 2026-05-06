import { IPolygon2D, IShape, ShapeController, ShapeType } from '@hao/gl';
import type { Polygon } from 'polybooljs';
import DlzPolybool from './DlzPolyBool';

export class ShapePolyBool {
  static shape2Polygon(shape: IShape): Polygon {
    const regions = [];
    const shapeInfo = ShapeController.getShapePolygonInfoByShape(shape);
    for (const polygon of [shapeInfo.polygon, ...shapeInfo.holes]) {
      const region = [];
      for (const point of polygon) {
        const polyboolPoint = [];
        polyboolPoint.push(point.x, point.y);
        region.push(polyboolPoint);
      }
      regions.push(region);
    }
    return {
      regions,
      inverted: false,
    };
  }

  static polygon2Shape(polygon: Polygon): IShape<ShapeType.Polygon> {
    const shape: IShape<ShapeType.Polygon> = {
      type: ShapeType.Polygon,
      options: {
        polygon: [],
      },
      holes: [],
    };
    for (const region of polygon.regions) {
      const polygon: IPolygon2D = [];
      for (const point of region) {
        polygon.push({
          x: point[0],
          y: point[1],
        });
      }
      if (shape.options.polygon.length === 0) {
        shape.options.polygon = polygon;
      } else {
        shape.holes!.push({
          type: ShapeType.Polygon,
          options: {
            polygon,
          },
        });
      }
    }
    return shape;
  }

  static polygon2Shapes(polygon: Polygon): IShape<ShapeType.Polygon>[] {
    const shapes: IShape<ShapeType.Polygon>[] = [];
    for (const region of polygon.regions) {
      const polygon: IPolygon2D = [];
      for (const point of region) {
        polygon.push({
          x: point[0],
          y: point[1],
        });
      }
      const shape: IShape<ShapeType.Polygon> = {
        type: ShapeType.Polygon,
        options: {
          polygon,
        },
      };
      shapes.push(shape);
    }
    return shapes;
  }

  static union(shape1: IShape, shape2: IShape, precision = 3): IShape<ShapeType.Polygon>[] {
    const poly1 = this.shape2Polygon(shape1);
    const poly2 = this.shape2Polygon(shape2);
    const resPoly = DlzPolybool.union(poly1, poly2, precision);
    return this.polygon2Shapes(resPoly);
  }

  static intersect(shape1: IShape, shape2: IShape, precision = 3): IShape<ShapeType.Polygon>[] {
    const poly1 = this.shape2Polygon(shape1);
    const poly2 = this.shape2Polygon(shape2);
    const resPoly = DlzPolybool.intersect(poly1, poly2, precision);
    return this.polygon2Shapes(resPoly);
  }

  static difference(shape1: IShape, shape2: IShape, precision = 3): IShape<ShapeType.Polygon>[] {
    const poly1 = this.shape2Polygon(shape1);
    const poly2 = this.shape2Polygon(shape2);
    const resPoly = DlzPolybool.difference(poly1, poly2, precision);
    return this.polygon2Shapes(resPoly);
  }
}
