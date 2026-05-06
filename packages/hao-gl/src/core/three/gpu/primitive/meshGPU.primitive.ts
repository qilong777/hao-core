import type { PrimitiveType } from '@/index';
import { createMeshPrimitiveClass } from '../../shared/primitive/createMeshPrimitiveClass';
import { materialManagerGPU } from '../material/material.manager.gpu';

const MeshPrimitiveBase = createMeshPrimitiveClass(materialManagerGPU);

/** GPU 侧 MeshPrimitiveGPU：复用 shared 工厂，绑定 GPU 的 materialManagerGPU（注入 *NodeMaterial） */
export class MeshPrimitiveGPU<T extends PrimitiveType> extends MeshPrimitiveBase<T> {}
