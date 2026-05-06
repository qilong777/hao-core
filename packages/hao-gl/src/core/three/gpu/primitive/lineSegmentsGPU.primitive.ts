import type { PrimitiveType } from '@/index';
// WebGPU 专用 LineSegments2，与 Line2NodeMaterial 配套
import { LineSegments2 as GPULineSegments2 } from 'three/addons/lines/webgpu/LineSegments2.js';
import { createLineSegmentsPrimitiveClass } from '../../shared/primitive/createLineSegmentsPrimitiveClass';
import { materialManagerGPU } from '../material/material.manager.gpu';

const LineSegmentsPrimitiveBase = createLineSegmentsPrimitiveClass(
  materialManagerGPU,
  GPULineSegments2 as any,
);

/** GPU 侧 LineSegmentsPrimitiveGPU：复用 shared 工厂，使用 Line2NodeMaterial + WebGPU 版 LineSegments2 */
export class LineSegmentsPrimitiveGPU<
  T extends PrimitiveType,
> extends LineSegmentsPrimitiveBase<T> {}
