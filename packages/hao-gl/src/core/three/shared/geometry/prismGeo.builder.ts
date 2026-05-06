import type { IPrism } from '@/common/interfaces/geoParams.interface';
import type { IGeometry } from './interface';
import { ExtrudeGeometry } from './override/ExtrudeGeometry.js';
import { ShapeBuilder } from './shape.builder';

export class PrismGeoBuilder {
  static createByParams(params: IPrism): IGeometry {
    const shape = ShapeBuilder.createShape(params.section);
    const extrudeSettings = {
      bevelEnabled: false,
      depth: params.height,
      top: params.top ?? true,
      bottom: params.bottom ?? true,
    };
    return new ExtrudeGeometry(shape, extrudeSettings);
  }
}
