import {
  GLType,
  MaterialType,
  PrimitiveType,
  ShapeType,
  type IContainer,
  type IObject3D,
  type IPolygon2D,
} from '@hao/gl';
import { ThreeDCanvas } from 'stage/services/canvas/ThreeDCanvas';
import { ThreeDGpuCanvas } from 'stage/services/canvas/ThreeDGpuCanvas';
import { createGl } from 'stage/services/gl';
import {
  AmbientLight,
  DirectionalLight,
  InstancedMesh,
  Matrix4,
  Scene,
  Vector2,
  Vector3,
} from 'three';

/** 默认实例数：单份几何 + `InstancedMesh`，一次 draw（batch 内仍按引擎实现细分） */
export const INSTANCED_PRISM_STRESS_COUNT = 300_0000;

/** 防止误传超大 count 拖垮页面 */
export const INSTANCED_PRISM_STRESS_COUNT_MAX = 500_0000;

export interface IInitOptions {
  GLType?: GLType;
}

function addLight(root: IContainer) {
  const ambient = new AmbientLight(0xffffff);
  root.add(ambient);

  const directional = new DirectionalLight(0xffffff);
  directional.position.set(0, 120_000, 180_000);
  directional.lookAt(new Vector3());
  root.add(directional);
}

function getSimplePrismPolygon(): IPolygon2D {
  return [new Vector2(0, 0), new Vector2(400, 0), new Vector2(400, 300), new Vector2(0, 300)];
}

/**
 * 单份 Prism 挤出几何 + `InstancedMesh` 承载 `count` 个实例（与 N 份独立 Mesh 对比用）。
 * 实例矩阵在分配后批量写入，`instanceMatrix.needsUpdate` 只打一次，避免初始化阶段被拖慢。
 */
export function init(container: HTMLElement, options: IInitOptions & { count?: number } = {}) {
  const glType = options.GLType ?? GLType.ThreejsGL;
  const count = Math.min(
    Math.max(1, options.count ?? INSTANCED_PRISM_STRESS_COUNT),
    INSTANCED_PRISM_STRESS_COUNT_MAX,
  );

  const gl = createGl(glType);
  const isGpu = glType === GLType.ThreejsGPU;
  const canvas = isGpu ? new ThreeDGpuCanvas(new Scene()) : new ThreeDCanvas(new Scene());
  canvas.mount(container);

  // 约 sqrt(count)*step 量级铺排，略缩小视野
  canvas.getCamera().zoom = 0.018;

  const root = gl.createContainer(canvas.getScene() as unknown as IObject3D);
  addLight(root);

  const polygon = getSimplePrismPolygon();
  const cols = Math.ceil(Math.sqrt(count));
  const stepX = 900;
  const stepY = 700;

  const t0 = performance.now();
  const instanced = gl.createInstancedPrimitive(
    {
      type: PrimitiveType.PrismMesh,
      options: {
        prism: {
          height: 250,
          section: {
            type: ShapeType.Polygon,
            options: { polygon },
          },
        },
        uvNormalizeOptions: {
          bb: 'AABB',
          axis: 'xy',
        },
      },
    },
    {
      type: MaterialType.MeshBasic,
      options: {
        color: 0x88aadd,
      },
    },
    count,
    root,
  );

  const t1 = performance.now();

  for (let i = 0; i < count; i++) {
    instanced.createInstance();
  }

  const im = instanced as unknown as InstancedMesh;
  const arr = im.instanceMatrix.array as Float32Array;
  const mat = new Matrix4();
  for (let i = 0; i < count; i++) {
    const ix = i % cols;
    const iy = Math.floor(i / cols);
    mat.identity();
    mat.setPosition(ix * stepX, iy * stepY, 0);
    mat.toArray(arr, i * 16);
  }
  im.instanceMatrix.needsUpdate = true;

  const t2 = performance.now();
  console.info(
    `[prismInstancedStress] geo ${(t1 - t0).toFixed(0)}ms, instances+matrices ${(t2 - t1).toFixed(0)}ms, total ${(t2 - t0).toFixed(0)}ms; mode=${isGpu ? 'WebGPU' : 'WebGL'}; count=${count}`,
  );

  return () => {
    canvas.dispose();
  };
}
