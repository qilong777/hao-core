/*
 * @Author: 廖奕浩 1635889910@qq.com
 * @Date: 2023-05-18 20:59:48
 * @LastEditors: 廖奕浩 1635889910@qq.com
 * @LastEditTime: 2023-05-29 15:31:48
 * @FilePath: \constructSplit\src\dlzThree\webgl\lib\controls\ZoomByMousePosControls.ts
 * @Description: 使控制器跟随鼠标位置缩放（之前只考虑了2D，把2D用到3D发现效果也不错，就先一起用吧）
 *
 * Copyright (c) 2023 by ${git_name_email}, All Rights Reserved.
 */
import { MOUSE, PerspectiveCamera, Vector3, type OrthographicCamera } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * 与具体 GL/GPU 实现解耦的最小 canvas 抽象，避免控件被 ThreejsCanvas 的强类型绑定
 */
interface IZoomCanvas {
  getCamera(): OrthographicCamera | PerspectiveCamera;
  getRenderer(): { domElement: HTMLCanvasElement };
  getWorldPosition(p: { x: number; y: number }): { x: number; y: number; z: number };
}

export class ZoomByMousePosControls extends OrbitControls {
  private originZoom?: number = undefined;
  private readonly startScreenPos = new Vector3(0, 0);
  private readonly startWorldPos = new Vector3(0, 0);

  screenPos = new Vector3(0, 0, 0);
  worldPos = new Vector3(0, 0, 0);

  domElement: HTMLElement;
  object: OrthographicCamera | PerspectiveCamera;
  constructor(private readonly canvas: IZoomCanvas) {
    super(canvas.getCamera(), canvas.getRenderer().domElement);
    this.domElement = canvas.getRenderer().domElement;
    this.object = canvas.getCamera();
    this.init();
  }

  init() {
    this.onControlsEnd = this.onControlsEnd.bind(this);
    this.onControlsStart = this.onControlsStart.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.addEventListener('start', this.onControlsStart);
    this.addEventListener('end', this.onControlsEnd);
    this.domElement.addEventListener('mousemove', this.onMouseMove);

    this.screenSpacePanning = true;
    this.target.x = this.object.position.x;
    this.target.y = this.object.position.y;
    this.target.z = 0;
    this.zoomSpeed = 3;
    this.enableRotate = false;
    this.mouseButtons = {
      // 左键
      LEFT: MOUSE.LEFT,
      // 滚轮滑动
      MIDDLE: MOUSE.RIGHT,
      // 右键
      RIGHT: MOUSE.PAN,
    };
    this.update();
  }

  onMouseMove(event: MouseEvent) {
    this.screenPos.set(event.offsetX, event.offsetY, 0);
    this.worldPos.copy(this.getWorldPos(event.offsetX, event.offsetY));
  }

  onControlsStart() {
    this.originZoom = this.object.zoom;

    const screenPos = this.screenPos;
    const worldPos = this.worldPos;

    this.startWorldPos.set(worldPos.x, worldPos.y, 0);
    this.startScreenPos.set(screenPos.x, screenPos.y, 0);
  }

  onControlsEnd() {
    // 如果没有调用start或者本次change不是缩放则return
    if (this.originZoom === undefined || this.originZoom === this.object.zoom) {
      this.originZoom = undefined;
      return;
    }
    // 防止没有触发start直接触发end
    this.originZoom = undefined;
    const worldPos = this.canvas.getWorldPosition(this.startScreenPos);
    const vec = new Vector3(worldPos.x, worldPos.y, worldPos.z).sub(this.startWorldPos);
    vec.z = 0;
    this.object.position.sub(vec);
    this.target.sub(vec);
    this.update();
  }

  getWorldPos(x: number, y: number) {
    if (!this.object) {
      return new Vector3(0, 0, 0);
    }
    const width = this.domElement.clientWidth;
    const height = this.domElement.clientHeight;
    const x1 = (x / width) * 2 - 1;
    const y1 = -(y / height) * 2 + 1;
    const p = new Vector3(x1, y1, 0).unproject(this.object);

    // NaN异常处理
    p.set(p.x || 0, p.y || 0, p.z || 0);

    // unproject坐标转化，屋里坐标转化为3V世界的坐标
    return p;
  }

  dispose() {
    super.dispose();
    this.removeEventListener('start', this.onControlsStart);
    this.removeEventListener('end', this.onControlsEnd);
    this.domElement.removeEventListener('mousemove', this.onMouseMove);
  }
}
