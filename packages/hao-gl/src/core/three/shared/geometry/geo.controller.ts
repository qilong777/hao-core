import type { IBrep, IPartialPoint3D, ITransformOptions, IUvNormalizeOptions } from '@/index';
import { BufferGeometry, Color, Float32BufferAttribute, type ColorRepresentation } from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { _box3, _euler, _matrix4, _quaternion, _scale, _vec3 } from '../share';
import type { IGeometry } from './interface';

export class GeoController {
  static initIndex(geometry: IGeometry): IGeometry;
  static initIndex(geometry: IGeometry[]): IGeometry[];
  static initIndex(geometry: any): any {
    if (Array.isArray(geometry)) {
      return geometry.map(ele => this.initIndex(ele));
    }
    if (geometry.index) {
      return geometry;
    }
    const index = [];
    const count = geometry.attributes.position.count;
    for (let i = 0; i < count; i += 1) {
      index.push(i);
    }
    return geometry.setIndex(index) as IGeometry;
  }

  static mergeGeometries(geometries: IGeometry[]): IGeometry {
    if (geometries.length === 0) {
      return new BufferGeometry();
    }
    // 合并前必须保证所有几何体都已 setIndex
    this.initIndex(geometries);
    return BufferGeometryUtils.mergeGeometries(geometries);
  }

  static translate(geo: IGeometry, position: IPartialPoint3D) {
    geo.translate(position.x ?? 0, position.y ?? 0, position.z ?? 0);
  }

  static rotate(geo: IGeometry, rotation: IPartialPoint3D) {
    const matrix = _matrix4
      .identity()
      .makeRotationFromEuler(_euler.set(rotation.x ?? 0, rotation.y ?? 0, rotation.z ?? 0));
    geo.applyMatrix4(matrix);
  }

  static scale(geo: IGeometry, scale: IPartialPoint3D | number) {
    if (typeof scale === 'number') {
      geo.scale(scale, scale, scale);
    } else {
      geo.scale(scale.x ?? 0, scale.y ?? 0, scale.z ?? 0);
    }
  }

  static transform(geo: IGeometry, transform: ITransformOptions) {
    if (transform.matrix) {
      geo.applyMatrix4(_matrix4.fromArray(transform.matrix));
      return;
    }
    _vec3.set(0, 0, 0);
    _euler.set(0, 0, 0);
    _scale.set(1, 1, 1);

    transform.position &&
      _vec3.set(transform.position.x ?? 0, transform.position.y ?? 0, transform.position.z ?? 0);
    transform.rotation &&
      _euler.set(transform.rotation.x ?? 0, transform.rotation.y ?? 0, transform.rotation.z ?? 0);
    transform.scale &&
      _scale.set(transform.scale.x ?? 1, transform.scale.y ?? 1, transform.scale.z ?? 1);
    const matrix = _matrix4.compose(_vec3, _quaternion.setFromEuler(_euler), _scale);

    geo.applyMatrix4(matrix);
  }

  /** uv转为0-1 */
  static normalizeUV(geo: IGeometry, uvNormalizeOptions: IUvNormalizeOptions) {
    if (!uvNormalizeOptions) {
      return;
    }
    const uv = geo.getAttribute('uv');

    const position = geo.getAttribute('position');
    const { bb = 'AABB', axis = 'xy', translate = { x: 0, y: 0, z: 0 } } = uvNormalizeOptions;

    if (bb === 'AABB' || bb === 'MaxAABB' || bb === 'MinAABB') {
      _box3.makeEmpty();
      for (let i = 0; i < position.count; i += 1) {
        _box3.expandByPoint(_vec3.set(position.getX(i), position.getY(i), position.getZ(i)));
      }
      const { min, max } = _box3;

      const offset = { x: 0 - min.x, y: 0 - min.y, z: 0 - min.z };
      const range = { x: max.x - min.x, y: max.y - min.y, z: max.z - min.z };

      const map: Record<'x' | 'y' | 'z', 'getX' | 'getY' | 'getZ'> = {
        x: 'getX',
        y: 'getY',
        z: 'getZ',
      };

      const [axis1, axis2] = axis.split('') as ['x' | 'y' | 'z', 'x' | 'y' | 'z'];
      const [func1, func2] = [map[axis1], map[axis2]];

      let range1 = range[axis1];
      let range2 = range[axis2];
      if (bb === 'MaxAABB') {
        range1 = Math.max(range1, range2);
        range2 = range1;
      } else if (bb === 'MinAABB') {
        range1 = Math.min(range1, range2);
        range2 = range1;
      }

      for (let i = 0; i < uv.count; i += 1) {
        uv.setXY(
          i,
          (position[func1](i) + offset[axis1] + (translate[axis1] ?? 0)) / range1,
          (position[func2](i) + offset[axis2] + (translate[axis2] ?? 0)) / range2,
        );
      }
    }
  }

  static computeTangents(geo: IGeometry) {
    this.initIndex(geo);
    geo.computeTangents();
    return geo;
  }

  static setColorAttribute(geo: IGeometry, color: ColorRepresentation) {
    color = new Color(color);
    const colors = [];
    for (let i = 0; i < geo.attributes.position.count; i += 1) {
      colors.push(color.r, color.g, color.b);
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  }

  static getBrep(geo: IGeometry): IBrep {
    const position = geo.getAttribute('position');
    const index = geo.getIndex();
    const normals = geo.getAttribute('normal');
    const uvs = geo.getAttribute('uv');
    const tangents = geo.getAttribute('tangent');
    const brep: IBrep = {
      vertices: position?.array ? Array.from(position.array) : [],
      indices: index?.array ? Array.from(index.array) : undefined,
      normals: normals?.array ? Array.from(normals.array) : undefined,
      uvs: uvs?.array ? Array.from(uvs.array) : undefined,
      tangents: tangents?.array ? Array.from(tangents.array) : undefined,
    };
    return brep;
  }

  /**
   * 复用几何体顶点：相同坐标的顶点共享同一个索引，避免合并几何体时产生重复顶点
   */
  static reUseGeometryIndex(geometry: BufferGeometry): BufferGeometry {
    if (geometry.userData.reUsed$$) {
      return geometry;
    }

    if (!geometry.index) {
      const count = geometry.attributes.position.count;
      const arr = [];
      const vertexInfoSet2VertexIndex = new Map<string, number>();
      for (let i = 0; i < count; i += 1) {
        const vertexInfo = this.getVertexInfoString(geometry, i);
        const index = vertexInfoSet2VertexIndex.get(vertexInfo);
        if (index !== undefined) {
          arr.push(index);
        } else {
          vertexInfoSet2VertexIndex.set(vertexInfo, i);
          arr.push(i);
        }
      }
      geometry.setIndex(arr);
    } else {
      const index = geometry.index;
      const count = index.count;
      const arr = [];
      const vertexInfoSet2VertexIndex = new Map<string, number>();
      for (let i = 0; i < count; i += 3) {
        const a = index.getX(i);
        const b = index.getY(i);
        const c = index.getZ(i);
        for (const originVertexIndex of [a, b, c]) {
          const vertexInfo = this.getVertexInfoString(geometry, originVertexIndex);
          const vertexIndex = vertexInfoSet2VertexIndex.get(vertexInfo);
          if (vertexIndex !== undefined) {
            arr.push(vertexIndex);
          } else {
            vertexInfoSet2VertexIndex.set(vertexInfo, originVertexIndex);
            arr.push(originVertexIndex);
          }
        }
      }
      geometry.setIndex(arr);
    }

    geometry.userData.reUsed$$ = true;

    return geometry;
  }

  private static getVertexInfoString(geometry: BufferGeometry, index: number) {
    const position = geometry.attributes.position;
    const normal = geometry.attributes.normal;
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);

    const x1 = normal?.getX(index) ?? 0;
    const y1 = normal?.getY(index) ?? 0;
    const z1 = normal?.getZ(index) ?? 0;

    return `${x}$${y}$${z}$${x1}$${y1}$${z1}`;
  }
}
