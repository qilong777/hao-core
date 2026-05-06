import type { IShape, ShapeType } from '@/common/interfaces/shape.interface';
import { ShapeGeometry } from 'three';
import { ShapeBuilder } from './shape.builder';
import type { IGeometry } from './interface';

export class ShapeGeoBuilder {
  static createByParams(params: IShape<ShapeType>): IGeometry {
    const shape = ShapeBuilder.createShape(params);
    return new ShapeGeometry(shape);
  }
}
