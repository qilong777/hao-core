import type { PrimitiveType } from '@/index';
import { createInstancedMeshPrimitiveClass } from '../../shared/instance/createInstancedMeshPrimitiveClass';
import { materialManager } from '../material/material.manager';

const InstancedMeshPrimitiveBase = createInstancedMeshPrimitiveClass(materialManager);

/** GL 侧 InstancedMeshPrimitive：复用 shared 工厂，绑定 GL 的 materialManager */
export class InstancedMeshPrimitive<
  T extends PrimitiveType,
> extends InstancedMeshPrimitiveBase<T> {}
