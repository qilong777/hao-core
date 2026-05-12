import { createMaterialManager } from '../../shared/material/baseMaterialManager';
import { coreMaterialsGPU } from './constant.gpu';

/** GPU 侧的 materialManagerGPU 单例：基于共享基类，注入 GPU 端 *NodeMaterial 构造器 */
export const materialManagerGPU = createMaterialManager(coreMaterialsGPU);
(window as any).materialManagerGPU = materialManagerGPU;
