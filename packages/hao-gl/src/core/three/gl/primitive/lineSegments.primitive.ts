import type { PrimitiveType } from '@/index';
import { createLineSegmentsPrimitiveClass } from '../../shared/primitive/createLineSegmentsPrimitiveClass';
import { materialManager } from '../material/material.manager';

const LineSegmentsPrimitiveBase = createLineSegmentsPrimitiveClass(materialManager);

/** GL 侧 LineSegmentsPrimitive：复用 shared 工厂，使用 LineMaterial */
export class LineSegmentsPrimitive<T extends PrimitiveType> extends LineSegmentsPrimitiveBase<T> {}
