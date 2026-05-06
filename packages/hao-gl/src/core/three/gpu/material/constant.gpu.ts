import {
  Line2NodeMaterial,
  MeshBasicNodeMaterial,
  MeshMatcapNodeMaterial,
  MeshPhongNodeMaterial,
  MeshPhysicalNodeMaterial,
  NodeMaterial,
} from 'three/webgpu';
import { MaterialType } from '@/core/base/material/material.constant';
import type { ICoreMaterialsMap } from '../../shared/material/interface';
import { PavingBasicNodeMaterialGPU } from './customs/pavingBasicMaterial/PavingBasicNodeMaterialGPU';
import { PavingPhongNodeMaterialGPU } from './customs/pavingPhongMaterial/PavingPhongNodeMaterialGPU';

/**
 * GPU 侧的 coreMaterialsGPU：全部映射到 three/webgpu 的 *NodeMaterial。
 * - Line* → Line2NodeMaterial（与 three/addons/lines/webgpu/LineSegments2 对齐）
 * - Mesh* → 经典 Mesh*NodeMaterial
 * - Raw/LibShader → 通用 NodeMaterial 占位（暂不支持自定义 GLSL 注入，使用方需走 TSL）
 * - Paving* → 上一步 TSL 重写后的节点材质
 */
export const coreMaterialsGPU: ICoreMaterialsMap = {
  [MaterialType.LineBasic]: Line2NodeMaterial as any,
  [MaterialType.LineDashed]: Line2NodeMaterial as any,
  [MaterialType.MeshBasic]: MeshBasicNodeMaterial as any,
  [MaterialType.MeshPhong]: MeshPhongNodeMaterial as any,
  [MaterialType.MeshMatCap]: MeshMatcapNodeMaterial as any,
  [MaterialType.MeshPbr]: MeshPhysicalNodeMaterial as any,
  [MaterialType.RawShader]: NodeMaterial as any,
  [MaterialType.LibShader]: NodeMaterial as any,

  [MaterialType.PavingPhong]: PavingPhongNodeMaterialGPU as any,
  [MaterialType.PavingBasic]: PavingBasicNodeMaterialGPU as any,
};

// coreTextures 与渲染器无关，复用 shared 的实现
export { coreTextures } from '../../shared/material/coreTextures';
