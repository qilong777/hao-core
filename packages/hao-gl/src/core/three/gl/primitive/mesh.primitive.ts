import type { PrimitiveType } from '@/index';
import { createMeshPrimitiveClass } from '../../shared/primitive/createMeshPrimitiveClass';
import { materialManager } from '../material/material.manager';

const MeshPrimitiveBase = createMeshPrimitiveClass(materialManager);

/** GL 侧 MeshPrimitive：复用 shared 工厂，绑定 GL 的 materialManager */
export class MeshPrimitive<T extends PrimitiveType> extends MeshPrimitiveBase<T> {}
