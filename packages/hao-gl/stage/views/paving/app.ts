import { TextureType } from '@/core/base/material/texture.interface';
import {
  GeoController,
  GLType,
  MaterialType,
  PrimitiveGeoBuilder,
  PrimitiveType,
  ShapeController,
  ShapeType,
  type IContainer,
  type IObject3D,
} from '@hao/gl';
import { Point2Utils } from '@hao/math';
import { ThreeDCanvas } from 'stage/services/canvas/ThreeDCanvas';
import { ThreeDGpuCanvas } from 'stage/services/canvas/ThreeDGpuCanvas';
import { createGl } from 'stage/services/gl';
import {
  AmbientLight,
  AxesHelper,
  Float32BufferAttribute,
  LinearMipmapNearestFilter,
  Matrix3,
  NearestFilter,
  RepeatWrapping,
  Scene,
  Vector2,
} from 'three';
import { PavingMethod, PavingUnitType, PositionType } from './common/constants/paving.constant';
import type { IPavingEntity } from './common/interfaces/paving.interface';
import { createRepeatTextureSrc } from './repeatTextureGetter/repeatTextureGetter';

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

  const help = new AxesHelper(400);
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

  const pavingLength = 3000;
  const pavingWidth = 3000;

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
    },
    pavingMethod: PavingMethod.ContinueRepeat,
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
        // stage demo: 尺寸参数在此场景固定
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
            /** 材质 */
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

  const { position, offset } = paving.pavingLocation;

  const repeatTextureInfo = await createRepeatTextureSrc(paving as unknown as IPavingEntity);
  console.log(repeatTextureInfo);

  const { url, width, length, rotation } = repeatTextureInfo;

  const repeatX = pavingLength / length;
  const repeatY = pavingLength / width;

  const geo = PrimitiveGeoBuilder.create({
    type: PrimitiveType.PrismMesh,
    options: {
      prism: {
        section: paving.shape,
        height: 500,
        bottom: false,
      },
      uvNormalizeOptions: {
        bb: 'MaxAABB',
      },
    },
  });
  GeoController.initIndex(geo);

  const brep = GeoController.getBrep(geo);
  void position;
  void offset;

  // (translate.x += center.x * pavingLength), (translate.y += center.y * pavingWidth);
  const uvs = brep.uvs ?? [];
  const polygon = ShapeController.getPolygonByShape(paving.shape);
  void polygon;
  // for (let i = 0; i < uvs.length / 2; i++) {
  //   const positionX = brep.vertices[i * 3];
  //   const positionY = brep.vertices[i * 3 + 1];

  //   // uvs[i * 2] = (positionX + translate.x - box2.min.x) / pavingLength;
  //   // uvs[i * 2 + 1] = (positionY + translate.y - box2.min.y) / pavingWidth;
  //   uvs[i * 2] = (positionX - box2.min.x) / pavingLength;
  //   uvs[i * 2 + 1] = (positionY - box2.min.y) / pavingWidth;
  // }
  console.log(uvs);

  const uvA = new Float32BufferAttribute(uvs, 2);
  console.log(repeatX, repeatY);
  uvA.applyMatrix3(new Matrix3().setUvTransform(0, 0, repeatX, repeatY, rotation, 0, 0));

  // uvA.applyMatrix3(new Matrix3().scale(repeatX, repeatY));
  console.log([...uvA.array]);
  // uvA.applyMatrix3(new Matrix3().rotate((rotation * length) / width));

  const r = Math.atan2(length, width);
  console.log(r);

  // uvA.applyMatrix3(new Matrix3().rotate(r));

  console.log([...uvA.array]);
  const points = [
    {
      x: 0,
      y: 1,
    },
  ];
  Point2Utils.rotate(points, rotation);
  console.log(points);

  console.log(uvA);

  brep.uvs = [...uvA.array];

  gl.createPrimitive(
    {
      type: PrimitiveType.BrepMesh,
      options: {
        brep,
      },
    },
    {
      type: MaterialType.MeshBasic,
      options: {
        // color: 0x000000,
        color: 0xffffff,
        map: {
          type: TextureType.Image,
          options: {
            url: url,
            magFilter: NearestFilter,
            minFilter: LinearMipmapNearestFilter,
            wrapS: RepeatWrapping,
            wrapT: RepeatWrapping,
            // repeat: new Vector2(Math.max(repeatX, repeatY), Math.max(repeatX, repeatY)),
            // rotation: rotation,
            center: new Vector2(0, 0),
          },
        },
      },
    },
    root,
  );

  addLight(root);
  canvas.camera.zoom = 0.1;
  canvas.camera.updateProjectionMatrix();
  canvas.needsRender = true;

  return () => {
    // canvas.dispose();
  };
}
