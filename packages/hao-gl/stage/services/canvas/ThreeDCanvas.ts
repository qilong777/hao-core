import { ThreejsCanvas } from '@hao/gl';
import { OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SSAARenderPass } from 'three/examples/jsm/postprocessing/SSAARenderPass.js';
import { createDefaultOrthoCamera, installControls, setupCameraPose } from './threeDCanvasShared';
import type { ZoomByMousePosControls } from './ZoomByMousePosControls';

/**
 * GL 模式下的 3D 画布：基于 WebGLRenderer，与原实现等价；
 * 相机/控制器初始化抽到 threeDCanvasShared，与 GPU 版本共用
 */
export class ThreeDCanvas extends ThreejsCanvas {
  private controls!: ZoomByMousePosControls;
  declare camera: OrthographicCamera;
  private composer: EffectComposer;
  constructor(scene: Scene) {
    super(createDefaultOrthoCamera(), new WebGLRenderer({ antialias: true }), scene);
    this.init();
    this.controls = installControls(this as any);

    this.composer = new EffectComposer(this.renderer);
    this.composer.copyPass.material.toneMapped;
    const renderPass = new SSAARenderPass(this.scene, this.camera, 0xeeeeee, 1);
    this.composer.addPass(renderPass);
    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);
  }

  resize(width: number, height: number): void {
    this.composer.setSize(width, height);
    super.resize(width, height);
  }

  render(): void {
    if (this.needsRender) {
      this.beforeRenderCbList.forEach(cb => cb(this));
      this.renderer.render(this.scene, this.camera);
      this.afterRenderCbList.forEach(cb => cb(this));
      this.needsRender = false;
    }
  }

  fullScreen(): void {
    // demo 用，不实现具体行为
  }

  protected init(): void {
    super.init();
    setupCameraPose(this.scene, this.camera);
    this.setBgColor(0xeeeeee);
  }

  dispose() {
    super.dispose();
    this.controls.dispose();
  }
}
