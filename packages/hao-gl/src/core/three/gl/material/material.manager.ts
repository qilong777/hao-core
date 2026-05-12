import { createMaterialManager } from '../../shared/material/baseMaterialManager';
import { coreMaterials } from './constant';

/** GL 侧的 materialManager 单例：基于共享基类，注入 GL 经典材质构造器 */
export const materialManager = createMaterialManager(coreMaterials);
(window as any).materialManager = materialManager;
