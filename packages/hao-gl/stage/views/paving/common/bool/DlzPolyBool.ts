import PolyBool, { type GeoJSON, type Polygon, type Segment } from 'polybooljs';

function fixedRegionsPrecision(regions: number[][][], precision: number) {
  return regions.map(region => {
    const res = region.map(point => {
      const res = point.map(v => {
        const res = Number(v.toFixed(precision));
        return res;
      });
      return res;
    });
    return res;
  });
}

function helper(
  cb: (poly1: Polygon, poly2: Polygon) => any,
  poly1: Polygon,
  poly2: Polygon,
  precision = 3,
) {
  poly1.regions = fixedRegionsPrecision(poly1.regions, precision);
  poly2.regions = fixedRegionsPrecision(poly2.regions, precision);
  return cb(poly1, poly2);
}

function baseMethod(
  cb: (poly1: Polygon, poly2: Polygon) => any,
  poly1: Polygon,
  poly2: Polygon,
  precision = 3,
) {
  let resPoly;

  try {
    resPoly = helper(cb, poly1, poly2, precision);
  } catch (e) {
    if (precision > 0) {
      resPoly = helper(cb, poly1, poly2, precision - 1);
    }
  }
  return resPoly;
}

export default class DlzPolybool {
  /**
   * 相交
   * @param poly1
   * @param poly2
   * @param precision 精度
   * @returns
   */
  static intersect(poly1: Polygon, poly2: Polygon, precision = 3): Polygon {
    return baseMethod(PolyBool.intersect.bind(PolyBool), poly1, poly2, precision);
  }

  static difference(poly1: Polygon, poly2: Polygon, precision = 3): Polygon {
    return baseMethod(PolyBool.difference.bind(PolyBool), poly1, poly2, precision);
  }

  /**
   * 合并
   * @param poly1
   * @param poly2
   * @param precision 精度
   * @returns
   */
  static union(poly1: Polygon, poly2: Polygon, precision = 3): Polygon {
    return baseMethod(PolyBool.union.bind(PolyBool), poly1, poly2, precision);
  }

  static unionPolygons(polygons: Polygon[]): Polygon {
    let segments = PolyBool.segments(polygons[0]);
    for (let i = 1; i < polygons.length; i++) {
      const seg = PolyBool.segments(polygons[i]);
      const comb = PolyBool.combine(segments, seg);
      segments = PolyBool.selectUnion(comb);
    }
    return PolyBool.polygon(segments);
  }

  static combine(
    segment1: Segment,
    segment2: Segment,
  ): {
    combined: object;
    inverted1: boolean;
    inverted2: boolean;
  } {
    return PolyBool.combine(segment1, segment2);
  }

  static segments(poly: Polygon): Segment {
    return PolyBool.segments(poly);
  }

  static polygon(segments: Segment): Polygon {
    return PolyBool.polygon(segments);
  }

  static selectUnion(combined: object): Segment {
    return PolyBool.selectUnion(combined);
  }

  static polygonToGeoJSON(polygon: Polygon): GeoJSON {
    return PolyBool.polygonToGeoJSON(polygon);
  }
}
