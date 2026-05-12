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
import { AmbientLight, DirectionalLight, Scene, Vector2, Vector3 } from 'three';

/** 独立 Mesh 数量，用于 WebGL / WebGPU 渲染路径对比 */
export const PRISM_STRESS_COUNT = 50_000;

export interface IInitOptions {
  GLType?: GLType;
}

function addLight(root: IContainer) {
  const ambient = new AmbientLight(0xffffff);
  root.add(ambient);

  const directional = new DirectionalLight(0xffffff);
  directional.position.set(0, 8000, 12000);
  directional.lookAt(new Vector3());
  root.add(directional);
}

/**
 * 与 home 演示相同的带孔多边形截面（构建更慢，几何更重）。
 * 若只关心 draw call / API 差异，可改用 {@link getSimpleStressPrismPolygon}。
 */
function getHomeLikeStressPrismPolygon(): { polygon: IPolygon2D; holes: IPolygon2D[] } {
  const polygon: IPolygon2D = [
    new Vector2(0, 0),
    new Vector2(4800, 0),
    new Vector2(4800, 2800),
    new Vector2(0, 2800),
  ];
  const holes: IPolygon2D[] = [
    [
      new Vector2(500, 500),
      new Vector2(1500, 500),
      new Vector2(1500, 1500),
      new Vector2(500, 1500),
    ],
    [
      new Vector2(2000, 2000),
      new Vector2(2600, 2000),
      new Vector2(2600, 2600),
      new Vector2(2000, 2600),
    ],
  ];
  return { polygon, holes };
}

function getSimpleStressPrismPolygon(): IPolygon2D {
  return [new Vector2(0, 0), new Vector2(400, 0), new Vector2(400, 300), new Vector2(0, 300)];
}

/**
 * 创建 `count` 个独立 PrismMesh（每个一次 draw），按网格平铺。
 * @param useHeavySection 为 true 时使用与 home 相同的多边形+孔洞截面（场景构建会明显变慢）
 */
export function init(
  container: HTMLElement,
  options: IInitOptions & { count?: number; useHeavySection?: boolean } = {},
) {
  const glType = options.GLType ?? GLType.ThreejsGL;
  const count = options.count ?? PRISM_STRESS_COUNT;
  const useHeavySection = options.useHeavySection ?? false;

  const gl = createGl(glType);
  const isGpu = glType === GLType.ThreejsGPU;
  const canvas = isGpu ? new ThreeDGpuCanvas(new Scene()) : new ThreeDCanvas(new Scene());
  canvas.mount(container);

  canvas.getCamera().zoom = 0.08;

  const root = gl.createContainer(canvas.getScene() as unknown as IObject3D);
  addLight(root);

  const cols = Math.ceil(Math.sqrt(count));

  const heavy = useHeavySection ? getHomeLikeStressPrismPolygon() : null;
  const simplePoly = heavy ? null : getSimpleStressPrismPolygon();

  const stepX = useHeavySection ? 6500 : 900;
  const stepY = useHeavySection ? 4500 : 700;

  const t0 = performance.now();
  for (let i = 0; i < count; i++) {
    const ix = i % cols;
    const iy = Math.floor(i / cols);
    gl.createPrimitive(
      {
        type: PrimitiveType.PrismMesh,
        options: {
          prism: {
            height: useHeavySection ? 1000 : 250,
            section: heavy
              ? {
                  type: ShapeType.Polygon,
                  options: { polygon: heavy.polygon },
                  holes: heavy.holes.map(polygon => ({
                    type: ShapeType.Polygon,
                    options: { polygon },
                  })),
                }
              : {
                  type: ShapeType.Polygon,
                  options: { polygon: simplePoly! },
                },
          },
          transform: {
            position: {
              x: ix * stepX,
              y: iy * stepY,
              z: 0,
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
      root,
    );
  }
  const buildMs = performance.now() - t0;
  console.info(
    `[prismStress] built ${count} PrismMesh (${isGpu ? 'WebGPU' : 'WebGL'}) in ${buildMs.toFixed(0)}ms; heavySection=${useHeavySection}`,
  );

  return () => {
    canvas.dispose();
  };
}
