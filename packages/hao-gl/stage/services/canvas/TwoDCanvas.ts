import { ThreejsCanvas } from '@hao/gl';
import { MOUSE, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { ZoomByMousePosControls } from './ZoomByMousePosControls';

export class TwoDCanvas extends ThreejsCanvas {
  fullScreen(): void {
    // demo 用，不实现具体行为
  }
  private readonly controls = new ZoomByMousePosControls(this);
  declare camera: OrthographicCamera;
  constructor(scene: Scene) {
    super(
      new OrthographicCamera(0, 1, 0, 1, -200000, 200000),
      new WebGLRenderer({ antialias: true }),
      scene,
    );
    this.initControls();
  }
  private initControls() {
    this.controls.enableRotate = false;
    this.controls.enableZoom = true;
    this.controls.zoomSpeed = 2;
    this.controls.mouseButtons = {
      // 左键
      LEFT: null,
      // 滚轮滑动
      MIDDLE: MOUSE.PAN,
      // 右键
      RIGHT: MOUSE.PAN,
    };
    this.controls.addEventListener('change', () => {
      this.needsRender = true;
    });
  }

  private initCamera() {
    const camera = this.camera;
    this.scene.add(camera);
    camera.position.z = 2000;
    camera.up.set(0, 0, 1);
    camera.lookAt(this.scene.position);
    camera.updateProjectionMatrix();
  }

  init(): void {
    super.init();
    this.initCamera();
    this.setBgColor(0x000000);
  }

  dispose() {
    super.dispose();
    this.controls.dispose();
  }
}
