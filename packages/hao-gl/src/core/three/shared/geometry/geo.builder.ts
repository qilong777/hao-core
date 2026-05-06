import type { IBrep, ISphereParams } from '@/common/interfaces/geoParams.interface';
import {
  BufferGeometry,
  Float32BufferAttribute,
  SphereGeometry,
  Triangle,
  Uint16BufferAttribute,
  Uint32BufferAttribute,
  Vector3,
} from 'three';
import { MathUtils } from 'three/src/math/MathUtils.js';
import type { IGeometry } from './interface';

function getUintBufferAttributeConsByCount(count: number) {
  return count > 65535 ? Uint32BufferAttribute : Uint16BufferAttribute;
}

const _v0 = /*@__PURE__*/ new Vector3();
const _v1 = /*@__PURE__*/ new Vector3();
const _normal = /*@__PURE__*/ new Vector3();
const _triangle = /*@__PURE__*/ new Triangle();

export class GeoBuilder {
  static createByBrep(brep: IBrep): IGeometry {
    const geometry = new BufferGeometry();

    geometry.setAttribute('position', new Float32BufferAttribute(brep.vertices, 3));

    if (brep.colors) {
      geometry.setAttribute('color', new Float32BufferAttribute(brep.colors, 3));
    }

    if (brep.normals) {
      geometry.setAttribute('normal', new Float32BufferAttribute(brep.normals, 3));
      geometry.normalizeNormals();
    }

    if (brep.uvs) {
      geometry.setAttribute('uv', new Float32BufferAttribute(brep.uvs, 2));
    }

    if (brep.indices) {
      const Cons = getUintBufferAttributeConsByCount(brep.indices.length);
      geometry.setIndex(new Cons(brep.indices, 1));
    }

    return geometry;
  }

  static createEdgeGeo(brep: IBrep, thresholdAngle = 1): IGeometry {
    const geometry = new BufferGeometry();
    const precisionPoints = 4;
    const precision = Math.pow(10, precisionPoints);
    const thresholdDot = Math.cos(MathUtils.DEG2RAD * thresholdAngle);

    const indexAttr = brep.indices ? new Uint32BufferAttribute(brep.indices, 1) : null;
    const positionAttr = new Float32BufferAttribute(brep.vertices, 3);
    const indexCount = indexAttr ? indexAttr.count : positionAttr.count;

    const indexArr = [0, 0, 0];
    const vertKeys = ['a', 'b', 'c'];
    const hashes = new Array(3);

    const edgeData: any = {};
    const vertices = [];
    for (let i = 0; i < indexCount; i += 3) {
      if (indexAttr) {
        indexArr[0] = indexAttr.getX(i);
        indexArr[1] = indexAttr.getX(i + 1);
        indexArr[2] = indexAttr.getX(i + 2);
      } else {
        indexArr[0] = i;
        indexArr[1] = i + 1;
        indexArr[2] = i + 2;
      }

      const { a, b, c } = _triangle;
      a.fromBufferAttribute(positionAttr, indexArr[0]);
      b.fromBufferAttribute(positionAttr, indexArr[1]);
      c.fromBufferAttribute(positionAttr, indexArr[2]);
      _triangle.getNormal(_normal);

      hashes[0] = `${Math.round(a.x * precision)},${Math.round(a.y * precision)},${Math.round(
        a.z * precision,
      )}`;
      hashes[1] = `${Math.round(b.x * precision)},${Math.round(b.y * precision)},${Math.round(
        b.z * precision,
      )}`;
      hashes[2] = `${Math.round(c.x * precision)},${Math.round(c.y * precision)},${Math.round(
        c.z * precision,
      )}`;

      // 跳过退化三角形
      if (hashes[0] === hashes[1] || hashes[1] === hashes[2] || hashes[2] === hashes[0]) {
        continue;
      }

      for (let j = 0; j < 3; j++) {
        const jNext = (j + 1) % 3;
        const vecHash0 = hashes[j];
        const vecHash1 = hashes[jNext];
        const v0 = (_triangle as any)[vertKeys[j]];
        const v1 = (_triangle as any)[vertKeys[jNext]];

        const hash = `${vecHash0}_${vecHash1}`;
        const reverseHash = `${vecHash1}_${vecHash0}`;

        if (reverseHash in edgeData && edgeData[reverseHash]) {
          // 邻边夹角大于阈值时，认为该边是模型的可见折边
          if (_normal.dot(edgeData[reverseHash].normal) <= thresholdDot) {
            vertices.push(v0.x, v0.y, v0.z);
            vertices.push(v1.x, v1.y, v1.z);
          }

          edgeData[reverseHash] = null;
        } else if (!(hash in edgeData)) {
          edgeData[hash] = {
            index0: indexArr[j],
            index1: indexArr[jNext],
            normal: _normal.clone(),
          };
        }
      }
    }

    for (const key in edgeData) {
      if (edgeData[key]) {
        const { index0, index1 } = edgeData[key];
        _v0.fromBufferAttribute(positionAttr, index0);
        _v1.fromBufferAttribute(positionAttr, index1);

        vertices.push(_v0.x, _v0.y, _v0.z);
        vertices.push(_v1.x, _v1.y, _v1.z);
      }
    }

    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    return geometry;
  }

  static createSphereGeo(params: ISphereParams): IGeometry {
    const {
      center,
      radius,
      widthSegments,
      heightSegments,
      phiStart,
      phiLength,
      thetaStart,
      thetaLength,
    } = params;
    const geo = new SphereGeometry(
      radius,
      widthSegments,
      heightSegments,
      phiStart,
      phiLength,
      thetaStart,
      thetaLength,
    );
    geo.translate(center.x ?? 0, center.y ?? 0, center.z ?? 0);
    return geo;
  }
}
