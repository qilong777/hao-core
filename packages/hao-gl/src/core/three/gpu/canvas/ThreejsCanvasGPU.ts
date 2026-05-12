import type { IPoint2D, IPoint3D } from '@/common/interfaces/common.interface';
import type { ICanvas } from '@/core/base/canvas/canvas.interface';
import type { OrthographicCamera, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { Vector3 } from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { _vec3 } from '../../shared/share';
import { ThreeUtils } from '../../shared/utils/three.utils';

/**
 * GPU 模式下的画布封装：
 * - 渲染器使用 three/webgpu 的 WebGPURenderer，可在不支持 WebGPU 的环境自动回退到 WebGL
 * - WebGPURenderer.init() 是异步的，必须等其就绪后再启动 setAnimationLoop
 * - 对外保持与 GL 版本一致的 ICanvas 接口
 */
export abstract class ThreejsCanvasGPU implements ICanvas {
  private resizeObserver?: ResizeObserver;
  /** 未 layout 完成前可能为 0；禁止对 WebGPU 调用 setSize(0,0) 或 render，否则会创建非法 depth/swapchain */
  protected width = 0;
  protected height = 0;

  protected _needsRender: boolean = false;
  public get needsRender(): boolean {
    return this._needsRender;
  }
  public set needsRender(value: boolean) {
    this._needsRender = value;
  }

  beforeRenderCbList: ((canvas: ICanvas) => void)[] = [];
  afterRenderCbList: ((canvas: ICanvas) => void)[] = [];

  /** WebGPURenderer 初始化是异步的，外部可 await 该 Promise 等就绪 */
  protected initPromise?: Promise<void>;

  constructor(
    protected readonly camera: OrthographicCamera | PerspectiveCamera,
    protected readonly renderer: WebGPURenderer,
    protected readonly scene: Scene,
  ) {}

  getSize() {
    return {
      width: this.width,
      height: this.height,
    };
  }

  /**
   * 子类构造时调用，等 await renderer.init() 完成后再启用渲染循环；
   * 在 init Promise 完成前，render 不会触发，避免误调用未就绪的 renderer
   */
  protected init(): void {
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.initPromise = this.renderer.init().then(() => {
      this.renderer.setAnimationLoop(() => {
        this.render();
      });
      this.needsRender = true;
    });
  }

  /** 等待 WebGPU 初始化完成，外部页面切换时可用于 await */
  ready(): Promise<void> {
    return this.initPromise ?? Promise.resolve();
  }

  mount(container: HTMLElement): void {
    this.unmount();
    container.appendChild(this.renderer.domElement);
    const applyResize = () => {
      this.resize(container.offsetWidth, container.offsetHeight);
    };
    this.resizeObserver = new ResizeObserver(applyResize);
    this.resizeObserver.observe(container);
    applyResize();
    // 首帧容器常为 0×0（flex 链未结算），下一帧再量一次避免 Dawn 报空纹理
    requestAnimationFrame(() => {
      applyResize();
    });
  }

  unmount(): void {
    this.renderer.domElement.remove();
    this.resizeObserver?.disconnect();
  }

  onBeforeRender(cb: (canvas: ICanvas) => void): void {
    this.beforeRenderCbList.push(cb);
  }

  offBeforeRender(cb: (canvas: ICanvas) => void): void {
    const index = this.beforeRenderCbList.indexOf(cb);
    if (index !== -1) {
      this.beforeRenderCbList.splice(index, 1);
    }
  }

  onAfterRender(cb: (canvas: ICanvas) => void): void {
    this.afterRenderCbList.push(cb);
  }

  offAfterRender(cb: (canvas: ICanvas) => void): void {
    const index = this.afterRenderCbList.indexOf(cb);
    if (index !== -1) {
      this.afterRenderCbList.splice(index, 1);
    }
  }

  render(): void {
    if (!this.needsRender) {
      return;
    }
    if (this.width < 1 || this.height < 1) {
      return;
    }
    this.beforeRenderCbList.forEach(cb => cb(this));
    // WebGPURenderer.render 同样接受 (scene, camera) 签名
    this.renderer.render(this.scene, this.camera);
    this.afterRenderCbList.forEach(cb => cb(this));
    this.needsRender = false;
  }

  setVisible(visible: boolean): void {
    this.scene.visible = visible;
  }
  setBgColor(color: string | number): void {
    this.renderer.setClearColor(color);
  }
  getWorldPosition(screenPos: IPoint2D): IPoint3D {
    const { x, y } = screenPos;
    const { width, height } = this;
    const x1 = (x / width) * 2 - 1;
    const y1 = -(y / height) * 2 + 1;
    const p = _vec3.set(x1, y1, 0).unproject(this.camera);
    p.set(p.x || 0, p.y || 0, p.z || 0);
    return p.clone();
  }
  getScreenPosition(worldPos: IPoint3D): IPoint2D {
    _vec3.set(worldPos.x, worldPos.y, worldPos.z).project(this.camera);
    _vec3.set(_vec3.x || 0, _vec3.y || 0, _vec3.z || 0);

    const a = this.width / 2;
    const b = this.height / 2;
    const x = Math.round(_vec3.x * a + a);
    const y = Math.round(-_vec3.y * b + b);
    return {
      x,
      y,
    };
  }
  getWorldDistanceByPixel(pixel: number): number {
    const v1 = this.getWorldPosition({ x: 0, y: 0 });
    const v2 = this.getWorldPosition({ x: 0, y: pixel });
    return _vec3.set(v1.x, v1.y, v1.z).distanceTo(new Vector3(v2.x, v2.y, v2.z));
  }
  dispose() {
    this.resizeObserver?.disconnect();
    // 必须先拆掉场景里的 NodeMaterial / 纹理等，再 dispose 渲染器。
    // 若先 renderer.dispose()，WebGPU 后端已释放管线缓存，材质 dispose 可能访问 undefined（如 usedTimes）抛错。
    ThreeUtils.disposeChildren(this.scene);
    this.renderer.dispose();
  }
  resize(width: number, height: number) {
    const w = Math.max(0, Math.floor(width));
    const h = Math.max(0, Math.floor(height));
    if (w < 1 || h < 1) {
      return;
    }
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h);

    if ((this.camera as any).isOrthographicCamera) {
      const camera = this.camera as OrthographicCamera;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.left = -w / 2;
      camera.right = w / 2;
    } else {
      const camera = this.camera as PerspectiveCamera;
      camera.aspect = w / h;
    }
    this.camera.updateProjectionMatrix();
    this.needsRender = true;
  }
  setCursor(cursor: string): void {
    this.renderer.domElement.style.cursor = cursor;
  }
  getCursor(): string {
    return this.renderer.domElement.style.cursor;
  }

  getCamera(): OrthographicCamera | PerspectiveCamera {
    return this.camera;
  }
  /**
   * 返回的 renderer 同时兼容 WebGPURenderer 与外部期望的 WebGLRenderer 类型，
   * 对外仅保证 ICanvas 暴露的渲染接口可用
   */
  getRenderer(): WebGLRenderer {
    return this.renderer as unknown as WebGLRenderer;
  }
  getScene(): Scene {
    return this.scene;
  }

  getCanvasDom(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  abstract fullScreen(...options: any): void;

  add(...object: any): this {
    this.scene.add(...object);
    this.needsRender = true;
    return this;
  }
  remove(...object: any): this {
    this.scene.remove(...object);
    this.needsRender = true;
    return this;
  }
}
