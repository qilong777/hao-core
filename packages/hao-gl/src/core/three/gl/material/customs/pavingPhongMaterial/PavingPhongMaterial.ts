import { MeshPhongMaterial, ShaderLibShader, WebGLRenderer } from 'three';
import frag from './pavingPhong.frag.glsl?raw';
import vert from './pavingPhong.vert.glsl?raw';

export class PavingPhongMaterial extends MeshPhongMaterial {
  uniforms = {};
  constructor(parameters?: any) {
    const uniforms = parameters?.uniforms ?? {};
    delete parameters.uniforms;
    super(parameters);
    this.uniforms = uniforms;
  }
  onBeforeCompile(shader: ShaderLibShader, renderer: WebGLRenderer): void {
    shader.vertexShader = vert;
    shader.fragmentShader = frag;
    shader.uniforms = {
      ...shader.uniforms,
      ...this.uniforms,
    };
  }
}
