import { MeshBasicNodeMaterial } from 'three/webgpu';
import { buildPavingColorNodeGPU, type IRawPavingUniforms } from '../buildPavingColorNodeGPU';

/**
 * GPU 端使用 TSL 实现的铺贴 Basic 材质：
 * - 接口与 GLSL 版的 PavingBasicMaterial 保持一致：构造时支持 { color, uniforms }
 * - 通过 colorNode 注入 TSL 节点，把铺贴算法翻译成节点表达式，自动支持 WebGPU 与 WebGL 回退
 */
export class PavingBasicNodeMaterialGPU extends MeshBasicNodeMaterial {
  /** 保留外部可见的 uniforms 字段，结构沿用 IUniform<T>，便于业务代码继续 mutate value */
  uniforms: Record<string, { value: any }>;

  constructor(parameters: any = {}) {
    const uniforms: IRawPavingUniforms = parameters?.uniforms ?? {};
    const params = { ...parameters };
    delete params.uniforms;
    super(params);

    this.uniforms = uniforms as Record<string, { value: any }>;
    // 把 TSL 计算出的铺贴色挂到 colorNode；NodeMaterial 会用它替换默认 diffuse
    this.colorNode = buildPavingColorNodeGPU(uniforms) as any;
  }
}
