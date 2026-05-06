import { MeshPhongNodeMaterial } from 'three/webgpu';
import { buildPavingColorNodeGPU, type IRawPavingUniforms } from '../buildPavingColorNodeGPU';

/**
 * GPU 端使用 TSL 实现的铺贴 Phong 材质：
 * - 与 GLSL 版 PavingPhongMaterial 同形（接受 { color, uniforms }）
 * - colorNode 注入 TSL 计算出的铺贴色，Phong 光照由 MeshPhongNodeMaterial 自动处理
 */
export class PavingPhongNodeMaterialGPU extends MeshPhongNodeMaterial {
  uniforms: Record<string, { value: any }>;

  constructor(parameters: any = {}) {
    const uniforms: IRawPavingUniforms = parameters?.uniforms ?? {};
    const params = { ...parameters };
    delete params.uniforms;
    super(params);

    this.uniforms = uniforms as Record<string, { value: any }>;
    this.colorNode = buildPavingColorNodeGPU(uniforms) as any;
  }
}
