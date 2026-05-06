import { ThreejsCanvasGPU } from '@hao/gl';
import { OrthographicCamera, Scene } from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { createDefaultOrthoCamera, installControls, setupCameraPose } from './threeDCanvasShared';
import type { ZoomByMousePosControls } from './ZoomByMousePosControls';

/**
 * GPU 模式下的 3D 画布：使用 WebGPURenderer。
 * - WebGPURenderer.init() 是异步的，由父类 ThreejsCanvasGPU 内部 await 后再启动渲染循环
 * - 不接入 EffectComposer（它依赖 WebGL 管线），保持最小可行的渲染能力
 */
export class ThreeDGpuCanvas extends ThreejsCanvasGPU {
  private controls!: ZoomByMousePosControls;
  declare camera: OrthographicCamera;

  constructor(scene: Scene) {
    super(createDefaultOrthoCamera(), new WebGPURenderer({ antialias: true } as any), scene);
    this.init();
    this.controls = installControls(this as any);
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
    this.controls?.dispose();
  }
}
