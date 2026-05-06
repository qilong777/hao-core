import type { PrimitiveType } from '@/index';
import { createInstancedMeshPrimitiveClass } from '../../shared/instance/createInstancedMeshPrimitiveClass';
import { materialManagerGPU } from '../material/material.manager.gpu';

const InstancedMeshPrimitiveBase = createInstancedMeshPrimitiveClass(materialManagerGPU);

/** GPU 侧 InstancedMeshPrimitiveGPU：复用 shared 工厂，绑定 GPU 的 materialManagerGPU */
export class InstancedMeshPrimitiveGPU<
  T extends PrimitiveType,
> extends InstancedMeshPrimitiveBase<T> {}
