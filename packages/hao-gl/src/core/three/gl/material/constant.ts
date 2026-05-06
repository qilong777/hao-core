import {
  MeshBasicMaterial,
  MeshMatcapMaterial,
  MeshPhongMaterial,
  MeshPhysicalMaterial,
  RawShaderMaterial,
  ShaderMaterial,
} from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { MaterialType } from '@/core/base/material/material.constant';
import type { ICoreMaterialsMap } from '../../shared/material/interface';
import { PavingBasicMaterial } from './customs/pavingBasicMaterial/PavingBasicMaterial';
import { PavingPhongMaterial } from './customs/pavingPhongMaterial/PavingPhongMaterial';

/** GL 侧的 coreMaterials：使用 three 经典材质 + 基于 onBeforeCompile 注入 GLSL 的自定义铺贴材质 */
export const coreMaterials: ICoreMaterialsMap = {
  [MaterialType.LineBasic]: LineMaterial as any,
  [MaterialType.LineDashed]: LineMaterial as any,
  [MaterialType.MeshBasic]: MeshBasicMaterial,
  [MaterialType.MeshPhong]: MeshPhongMaterial,
  [MaterialType.MeshMatCap]: MeshMatcapMaterial,
  [MaterialType.MeshPbr]: MeshPhysicalMaterial,
  [MaterialType.RawShader]: RawShaderMaterial,
  [MaterialType.LibShader]: ShaderMaterial,

  [MaterialType.PavingPhong]: PavingPhongMaterial as any,
  [MaterialType.PavingBasic]: PavingBasicMaterial as any,
};

// coreTextures 与渲染器无关，复用 shared 的实现
export { coreTextures } from '../../shared/material/coreTextures';
