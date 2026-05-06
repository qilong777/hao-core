import { MOUSE, OrthographicCamera, type Scene } from 'three';
import { ZoomByMousePosControls } from './ZoomByMousePosControls';

/**
 * 把 ThreeDCanvas 与 ThreeDGpuCanvas 共用的相机/控制器初始化逻辑抽出来，
 * 两个 canvas 子类只负责创建对应的 renderer 与渲染主循环
 */
export interface IThreeDLikeCanvas {
  scene: Scene;
  camera: OrthographicCamera;
  needsRender: boolean;
  setBgColor(color: string | number): void;
  getCamera(): OrthographicCamera;
  getRenderer(): { domElement: HTMLCanvasElement };
  getWorldPosition(p: { x: number; y: number }): { x: number; y: number; z: number };
}

/** 创建一个统一的正交相机，初始范围 (0,1,0,1)，由 resize 实时更新 */
export function createDefaultOrthoCamera(near = -2_000_000, far = 2_000_000) {
  return new OrthographicCamera(0, 1, 0, 1, near, far);
}

/** 设置 demo 中常用的相机姿态：俯视 z 轴、默认距离 2000 */
export function setupCameraPose(scene: Scene, camera: OrthographicCamera) {
  scene.add(camera);
  camera.position.z = 2000;
  camera.up.set(0, 0, 1);
  camera.lookAt(scene.position);
  camera.updateProjectionMatrix();
}

/** 给画布安装 ZoomByMousePosControls，并在 change 时触发重绘 */
export function installControls(canvas: IThreeDLikeCanvas) {
  const controls = new ZoomByMousePosControls(canvas as any);
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.zoomSpeed = 2;
  controls.mouseButtons = {
    LEFT: null,
    MIDDLE: MOUSE.PAN,
    RIGHT: MOUSE.ROTATE,
  };
  controls.addEventListener('change', () => {
    canvas.needsRender = true;
  });
  return controls;
}
