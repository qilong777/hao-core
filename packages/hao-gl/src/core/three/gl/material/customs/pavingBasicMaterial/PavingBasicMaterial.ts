import { MeshBasicMaterial, ShaderLibShader, WebGLRenderer } from 'three';
import frag from './pavingBasic.frag.glsl?raw';
import vert from './pavingBasic.vert.glsl?raw';

export class PavingBasicMaterial extends MeshBasicMaterial {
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
