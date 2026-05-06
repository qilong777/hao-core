import { AnchorType } from '../constants/common.constant';
import type { IPartialZLine3D, IPartialZPoint, IPolygon2D } from '../interfaces/common.interface';

export class PolygonUtils {
  static getRectanglePolygonByLengthAndWidth(
    length: number,
    width: number,
    anchor: AnchorType = AnchorType.Center,
  ): IPolygon2D {
    const halfLength = length / 2;
    const halfWidth = width / 2;
    switch (anchor) {
      case AnchorType.LeftTop:
        return [
          { x: 0, y: -width },
          { x: length, y: -width },
          { x: length, y: 0 },
          { x: 0, y: 0 },
        ];

      case AnchorType.LeftCenter:
        return [
          { x: 0, y: -halfWidth },
          { x: length, y: -halfWidth },
          { x: length, y: halfWidth },
          { x: 0, y: halfWidth },
        ];

      case AnchorType.LeftBottom:
        return [
          { x: 0, y: 0 },
          { x: length, y: 0 },
          { x: length, y: width },
          { x: 0, y: width },
        ];

      case AnchorType.RightTop:
        return [
          { x: -length, y: -width },
          { x: 0, y: -width },
          { x: 0, y: 0 },
          { x: -length, y: 0 },
        ];

      case AnchorType.RightCenter:
        return [
          { x: -length, y: -halfWidth },
          { x: 0, y: -halfWidth },
          { x: 0, y: halfWidth },
          { x: -length, y: halfWidth },
        ];

      case AnchorType.RightBottom:
        return [
          { x: -length, y: 0 },
          { x: 0, y: 0 },
          { x: 0, y: width },
          { x: -length, y: width },
        ];

      case AnchorType.CenterTop:
        return [
          { x: -halfLength, y: -width },
          { x: halfLength, y: -width },
          { x: halfLength, y: 0 },
          { x: -halfLength, y: 0 },
        ];

      case AnchorType.CenterBottom:
        return [
          { x: -halfLength, y: 0 },
          { x: halfLength, y: 0 },
          { x: halfLength, y: width },
          { x: -halfLength, y: width },
        ];

      case AnchorType.Center:
        return [
          { x: -halfLength, y: -halfWidth },
          { x: halfLength, y: -halfWidth },
          { x: halfLength, y: halfWidth },
          { x: -halfLength, y: halfWidth },
        ];
      default:
        return [
          { x: -halfLength, y: -halfWidth },
          { x: halfLength, y: -halfWidth },
          { x: halfLength, y: halfWidth },
          { x: -halfLength, y: halfWidth },
        ];
    }
  }

  static getLinesByPolygon(polygon: IPartialZPoint[], closed = false) {
    const lines: IPartialZLine3D[] = [];
    for (let i = 0; i < polygon.length - 1; i++) {
      lines.push({
        startPoint: polygon[i],
        endPoint: polygon[i + 1],
      });
    }
    if (closed) {
      lines.push({
        startPoint: polygon[polygon.length - 1],
        endPoint: polygon[0],
      });
    }

    return lines;
  }

  static getArea(points: IPolygon2D) {
    let area = 0;
    const numPoints = points.length;
    let j = numPoints - 1;
    for (let i = 0; i < numPoints; i += 1) {
      area += (points[j].x + points[i].x) * (points[j].y - points[i].y);
      j = i; // j is previous vertex to i
    }
    return Math.abs(area / 2);
  }
}
