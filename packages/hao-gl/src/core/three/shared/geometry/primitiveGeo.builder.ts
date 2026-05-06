import { LogUtils } from '@/common/utils/log.utils';
import { PrimitiveType, type IPrimitiveParams } from '@/index';
import { BufferGeometry } from 'three';
import { GeoBuilder } from './geo.builder';
import { GeoController } from './geo.controller';
import type { IGeometry } from './interface';
import { LineGeoBuilder } from './lineGeo.builder';
import { PrismGeoBuilder } from './prismGeo.builder';
import { ShapeGeoBuilder } from './shapeGeo.builder';

export class PrimitiveGeoBuilder {
  static create(params: IPrimitiveParams<PrimitiveType>): IGeometry {
    let geo: IGeometry;
    switch (params.type) {
      case PrimitiveType.PolyLineSegments:
        geo = LineGeoBuilder.createByLines(
          (params as IPrimitiveParams<PrimitiveType.PolyLineSegments>).options.lines,
        );
        break;
      case PrimitiveType.ShapeMesh:
        geo = ShapeGeoBuilder.createByParams(
          (params as IPrimitiveParams<PrimitiveType.ShapeMesh>).options.shape,
        );
        break;
      case PrimitiveType.PrismMesh:
        geo = PrismGeoBuilder.createByParams(
          (params as IPrimitiveParams<PrimitiveType.PrismMesh>).options.prism,
        );
        break;
      case PrimitiveType.SphereMesh:
        geo = GeoBuilder.createSphereGeo(
          (params as IPrimitiveParams<PrimitiveType.SphereMesh>).options.sphere,
        );
        break;
      case PrimitiveType.BrepMesh:
      case PrimitiveType.BrepLineSegments:
        geo = GeoBuilder.createByBrep(
          (params as IPrimitiveParams<PrimitiveType.BrepMesh>).options.brep,
        );
        break;
      case PrimitiveType.EdgeLineSegments:
        geo = GeoBuilder.createEdgeGeo(
          (params as IPrimitiveParams<PrimitiveType.EdgeLineSegments>).options.brep,
        );
        break;
      case PrimitiveType.CompoundMesh:
        // eslint-disable-next-line no-case-declarations
        const geoArr = (
          params as IPrimitiveParams<PrimitiveType.CompoundMesh>
        ).options.primitives.map(param => this.create(param));
        geo = GeoController.mergeGeometries(geoArr);
        break;
      default:
        LogUtils.warn('PrimitiveGeoBuilder: unknown primitive type');
        geo = new BufferGeometry();
    }

    const { transform, uvNormalizeOptions, color } = params.options;

    transform && GeoController.transform(geo, transform);
    uvNormalizeOptions && GeoController.normalizeUV(geo, uvNormalizeOptions);

    if (typeof color !== 'undefined') {
      GeoController.setColorAttribute(geo, color);
    }
    return geo;
  }
}
