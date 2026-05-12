import { OrthographicCamera, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import type { IPoint2D, IPoint3D } from '@/common/interfaces/common.interface';
import type { ICanvas } from '@/core/base/canvas/canvas.interface';
import { _vec3 } from '../../shared/share';
import { ThreeUtils } from '../../shared/utils/three.utils';

export abstract class ThreejsCanvas implements ICanvas {
  private resizeObserver?: ResizeObserver;
  // 画布宽高，记录画布大小变化
  protected width!: number;
  protected height!: number;

  protected _needsRender: boolean = false;
  public get needsRender(): boolean {
    return this._needsRender;
  }
  public set needsRender(value: boolean) {
    this._needsRender = value;
  }

  beforeRenderCbList: ((canvas: ICanvas) => void)[] = [];
  afterRenderCbList: ((canvas: ICanvas) => void)[] = [];

  constructor(
    protected readonly camera: OrthographicCamera | PerspectiveCamera,
    protected readonly renderer: WebGLRenderer,
    protected readonly scene: Scene,
  ) {}

  getSize() {
    return {
      width: this.width,
      height: this.height,
    };
  }

  protected init(): void {
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setAnimationLoop(() => {
      this.render();
    });
  }

  mount(container: HTMLElement): void {
    this.unmount();
    container.appendChild(this.renderer.domElement);
    this.resizeObserver = new ResizeObserver(() => {
      this.resize(container.offsetWidth, container.offsetHeight);
    });
    this.resizeObserver.observe(container);
    this.resize(container.offsetWidth, container.offsetHeight);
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
    if (this.needsRender) {
      this.beforeRenderCbList.forEach(cb => cb(this));
      this.renderer.render(this.scene, this.camera);
      this.afterRenderCbList.forEach(cb => cb(this));
      this.needsRender = false;
    }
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
    // 与 WebGPU 侧一致：先释放场景内资源，再销毁渲染器，避免材质 dispose 时渲染器已 teardown。
    ThreeUtils.disposeChildren(this.scene);
    this.renderer.dispose();
  }
  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height);

    if ((this.camera as any).isOrthographicCamera) {
      const camera = this.camera as OrthographicCamera;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.left = -width / 2;
      camera.right = width / 2;
    } else {
      const camera = this.camera as PerspectiveCamera;
      camera.aspect = width / height;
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
  getRenderer(): WebGLRenderer {
    return this.renderer;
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
