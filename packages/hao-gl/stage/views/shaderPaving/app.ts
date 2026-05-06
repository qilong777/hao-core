import {
  GLType,
  MaterialType,
  PrimitiveType,
  ShapeType,
  TextureType,
  materialManager,
  textureManager,
  type IContainer,
  type IObject3D,
  type ITextureParams,
} from '@hao/gl';
import { ThreeDCanvas } from 'stage/services/canvas/ThreeDCanvas';
import { ThreeDGpuCanvas } from 'stage/services/canvas/ThreeDGpuCanvas';
import { createGl } from 'stage/services/gl';
import {
  AmbientLight,
  AxesHelper,
  Color,
  DirectionalLight,
  LinearFilter,
  LinearMipmapNearestFilter,
  NearestFilter,
  Scene,
  Vector2,
  Vector3,
} from 'three';
import { PavingMethod, PavingUnitType, PositionType } from './common/constants/paving.constant';
import type { IPavingEntity } from './common/interfaces/paving.interface';

export interface IInitOptions {
  GLType?: GLType;
}

type IPavingRenderInput = Pick<
  IPavingEntity,
  'shape' | 'pavingMethod' | 'gap' | 'pavingUnit' | 'pavingLocation'
>;

function addLight(root: IContainer) {
  const ambient = new AmbientLight(0xffffff);
  root.add(ambient);
  const light = new DirectionalLight(0xffffff, 1);
  light.position.set(0, 1000, 1000);
  light.lookAt(new Vector3());
  root.add(light);

  const help = new AxesHelper(10);
  root.add(help);
}

export async function init(container: HTMLElement, options: IInitOptions = {}) {
  const GLType = options.GLType ?? GLType.ThreejsGL;
  // 每个页面使用独立的 gl 实例，避免 GL/GPU 之间的状态串扰
  const gl = createGl(GLType);

  const isGpu = GLType === GLType.ThreejsGPU;
  const canvas = isGpu ? new ThreeDGpuCanvas(new Scene()) : new ThreeDCanvas(new Scene());
  canvas.mount(container);

  const root = gl.createContainer(canvas.getScene() as any as IObject3D);

  const pavingLength = 4000;
  const pavingWidth = 4000;

  const tileLength = 300;
  const tileWidth = 300;

  const paving: IPavingRenderInput = {
    shape: {
      type: ShapeType.Polygon,
      options: {
        polygon: [
          { x: 0, y: 0 },
          { x: pavingLength, y: 0 },
          { x: pavingLength, y: pavingWidth },
          { x: 0, y: pavingWidth },
        ],
      },
      holes: [
        {
          type: ShapeType.Polygon,
          options: {
            polygon: [
              { x: 1000, y: 1000 },
              { x: 2000, y: 1000 },
              { x: 2000, y: 2000 },
              { x: 1000, y: 2000 },
            ],
          },
        },
      ],
    },
    pavingMethod: PavingMethod.ThreeSixNineRepeat,
    gap: {
      width: 20,
      material: {
        id: '1732226094679838736',
        createTime: '2023-12-06 10:44:23',
        createdBy: '0',
        updateTime: '2023-12-06 11:03:20',
        updatedBy: '0',
        name: '抛釉砖',
        brand: '蒙娜丽莎031',
        materialType: '瓷砖',
        productType: '瓷砖',
        model: 'FMB0502(P)M',
        specification: null,
        length: 1200,
        width: 600,
        thickness: null,
        topShift: 0,
        picture:
          'https://dlz-private-test-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/picture-FMB0502(P)M.png',
        data: null,
        unit: '片',
        unitPrice: null,
        editEnabled: true,
        texturePaper: [
          'https://dlz-private-test-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/texture-FMB0502(P)M.png',
        ],
      },
    },
    pavingUnit: {
      type: PavingUnitType.Rectangle,
      getSizeParams() {
        return {
          length: tileLength,
          width: tileWidth,
        };
      },
      setSizeParams() {
        // stage demo: 不在这里动态更新铺贴单元尺寸
      },
      getTileUnits() {
        return [
          {
            shapes: [
              {
                type: ShapeType.Rect,
                options: {
                  length: tileLength,
                  width: tileWidth,
                },
              },
            ],
            material: {
              id: '1732226094679838736',
              createTime: '2023-12-06 10:44:23',
              createdBy: '0',
              updateTime: '2023-12-06 11:03:20',
              updatedBy: '0',
              name: '抛釉砖',
              brand: '蒙娜丽莎031',
              materialType: '瓷砖',
              productType: '瓷砖',
              model: 'FMB0502(P)M',
              specification: null,
              length: 1200,
              width: 600,
              thickness: null,
              topShift: 0,
              picture:
                'https://dlz-private-test-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/picture-FMB0502(P)M.png',
              data: null,
              unit: '片',
              unitPrice: null,
              editEnabled: true,
              texturePaper: [
                'https://dlz-private-test-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/8FMB100699PM.png',
              ],
            },
          },
        ];
      },
    },
    pavingLocation: {
      type: PositionType.LeftBottom,
      position: { x: 0, y: 0 },
      offset: { x: 0, y: 0 },
      rotation: Math.PI / 4,
      center: { x: 0, y: 0 },
    },
  };

  const mapMap: Record<string, ITextureParams<TextureType.Image>> = {};
  async function createShape({ rotation }: { rotation: number }) {
    await Promise.all(
      [
        'https://dlz-private-test2-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/texture-FMB0502(P)M-0.png',
      ].map(async (url, index) => {
        const key = 'map' + index;
        mapMap[key] = {
          type: TextureType.Image,
          options: {
            url,
            magFilter: LinearFilter,
            minFilter: LinearMipmapNearestFilter,
            colorSpace: 'srgb',
          },
        };
      }),
    );
    const repeatLength = 800;
    const repeatWidth = 800;

    return gl.createPrimitive(
      {
        type: PrimitiveType.PrismMesh,
        options: {
          prism: {
            section: paving.shape,
            height: 50,
          },
        },
      },
      {
        type: MaterialType.PavingPhong,
        options: {
          color: new Color(0xffffff),
          uniforms: {
            gapMap: {
              type: TextureType.Image,
              options: {
                url: 'https://dlz-private-test2-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/texture-5653cb57-6228-bb8c-35a8-78a811efdc38-0.png',
                magFilter: NearestFilter,
                minFilter: NearestFilter,
              },
            },
            repeatLength,
            repeatWidth,
            position: new Vector2(100, 100),
            rotation,
            pavingMethod: paving.pavingMethod,
            gapWidth: 1.5,
            polygon: [
              new Vector2(0, 0),
              new Vector2(0, repeatWidth),
              new Vector2(repeatLength, repeatWidth),
              new Vector2(repeatLength, 0),
            ],
            vertexCount: 4,
            ...mapMap,
            mapCount: 1,
          },
        },
      },
      root,
    );
  }

  const shape = await createShape({
    rotation: 0,
  });

  const shape1 = gl.createPrimitive(
    {
      type: PrimitiveType.PrismMesh,
      options: {
        prism: {
          section: paving.shape,
          height: 50,
        },
        uvNormalizeOptions: {
          bb: 'AABB',
        },
      },
    },
    {
      type: MaterialType.MeshPhong,
      options: {
        color: new Color(0xaaaaaa),
        map: {
          type: TextureType.Image,
          options: {
            url: 'https://dlz-private-test2-1312190317.cos.ap-guangzhou.myqcloud.com/upload/library/material/texture-SHDYXM 1201-0.png',
            magFilter: LinearFilter,
            minFilter: LinearMipmapNearestFilter,
          },
        },
      },
    },
    root,
  );

  shape1.toTranslate({
    x: 5000,
  });

  const stageWindow = window as unknown as Window & {
    materialManager: typeof materialManager;
    textureManager: typeof textureManager;
  };
  stageWindow.materialManager = materialManager;
  stageWindow.textureManager = textureManager;

  addLight(root);
  canvas.camera.zoom = 0.1;
  canvas.camera.updateProjectionMatrix();
  canvas.needsRender = true;

  canvas.onBeforeRender(() => {
    shape.updateMaterial({});
  });

  return () => {
    // canvas.dispose();
  };
}
