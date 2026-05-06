import type { IPartialZLine3D, IPartialZPoint } from '@/index';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { IGeometry } from './interface';

export class LineGeoBuilder {
  static createByPoints(points: IPartialZPoint[]): IGeometry {
    const vertices: number[] = [];
    points.forEach(point => {
      vertices.push(point.x, point.y, point.z ?? 0);
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    return geometry;
  }

  static createByLines(lines: IPartialZLine3D[]): IGeometry {
    const points: IPartialZPoint[] = [];

    lines.forEach(line => {
      points.push(line.startPoint, line.endPoint);
    });
    return this.createByPoints(points);
  }
}
