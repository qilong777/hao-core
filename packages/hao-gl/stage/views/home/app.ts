import { TextureType } from '@/core/base/material/texture.interface';
import { ModelType } from '@/core/base/model/model.interface';
import {
  GLType,
  MaterialType,
  PrimitiveType,
  ShapeType,
  type IContainer,
  type IMaterialParams,
  type IObject3D,
  type IPartialZLine3D,
  type IPartialZPoint,
  type IPolygon2D,
} from '@hao/gl';
import { createGl } from 'stage/services/gl';
import {
  AmbientLight,
  AxesHelper,
  Color,
  DirectionalLight,
  FrontSide,
  Matrix4,
  Object3D,
  Scene,
  Vector2,
  Vector3,
} from 'three';
import Stats from 'three/examples/jsm/libs/stats.module.js';
import { ThreeDCanvas } from '../../services/canvas/ThreeDCanvas';
import { ThreeDGpuCanvas } from '../../services/canvas/ThreeDGpuCanvas';
import { gridFragmentShader, gridVertexShader } from '../../services/glsl/grid.glsl';

export interface IInitOptions {
  GLType?: GLType;
}

let gl = createGl();

const stats = new Stats();
document.body.appendChild(stats.dom);

function addLight(root: IContainer) {
  const ambient = new AmbientLight(0xffffff);
  root.add(ambient);

  const directional = new DirectionalLight(0xffffff);
  directional.position.set(0, 1000, 1000);
  directional.lookAt(new Vector3());
  root.add(directional);

  const help = new AxesHelper(10000);
  root.add(help);
}
function addPrism(root: IContainer) {
  const polygon = [
    new Vector2(0, 0),
    new Vector2(4800, 0),
    new Vector2(4800, 2800),
    new Vector2(0, 2800),
  ];
  const holePolygons: IPolygon2D[] = [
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
  return gl.createPrimitive(
    {
      type: PrimitiveType.PrismMesh,
      options: {
        prism: {
          height: 1000,
          section: {
            type: ShapeType.Polygon,
            options: {
              polygon,
            },
            holes: holePolygons.map(polygon => ({
              type: ShapeType.Polygon,
              options: {
                polygon,
              },
            })),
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
        color: 0xffffff,
        // map: {
        //   type: TextureType.Image,
        //   options: {
        //     url: '/textures/tile1.jpg',
        //   },
        // },
      },
    },
    root,
  );
}

function addInstancedPrism(root: IContainer) {
  const polygon = [
    new Vector2(0, 0),
    new Vector2(4800, 0),
    new Vector2(4800, 2800),
    new Vector2(0, 2800),
  ];
  const holePolygons: IPolygon2D[] = [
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
  return gl.createInstancedPrimitive(
    {
      type: PrimitiveType.PrismMesh,
      options: {
        prism: {
          height: 1000,
          section: {
            type: ShapeType.Polygon,
            options: {
              polygon,
            },
            holes: holePolygons.map(polygon => ({
              type: ShapeType.Polygon,
              options: {
                polygon,
              },
            })),
          },
        },
        color: 0xff4400,
        uvNormalizeOptions: {
          bb: 'AABB',
          axis: 'xy',
        },
      },
    },
    {
      type: MaterialType.MeshBasic,
      options: {
        color: 0xffffff,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        // map: {
        //   type: TextureType.Image,
        //   options: {
        //     url: '/textures/tile1.jpg',
        //   },
        // },
      },
    },
    100,
    root,
  );
}

function addCompound(root: IContainer) {
  const holePolygons: IPolygon2D[] = [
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

  return gl.createPrimitive(
    {
      type: PrimitiveType.CompoundMesh,
      options: {
        primitives: holePolygons.map(polygon => ({
          type: PrimitiveType.PrismMesh,
          options: {
            prism: {
              height: 1000,
              section: {
                type: ShapeType.Polygon,
                options: {
                  polygon,
                },
              },
            },
            transform: {
              matrix: new Matrix4().setPosition(0, 0, 2000).toArray(),
            },
            uvNormalizeOptions: {
              bb: 'AABB',
              axis: 'xy',
            },
          },
        })),
      },
    },
    {
      type: MaterialType.MeshPhong,
      options: {
        color: 0xffffff,
        map: {
          type: TextureType.Image,
          options: {
            url: '/textures/tile1.jpg',
          },
        },
      },
    },
    root,
  );
}

function addSphere(root: IContainer) {
  return gl.createPrimitive(
    {
      type: PrimitiveType.SphereMesh,
      options: {
        sphere: {
          radius: 1000,
          center: {
            x: 0,
            y: 0,
            z: 1000,
          },
        },
      },
    },
    {
      type: MaterialType.MeshPhong,
      options: {
        color: 0xff4400,
      },
    },
    root,
  );
}

function addGrid(root: IContainer) {
  return gl.createPrimitive(
    {
      type: PrimitiveType.ShapeMesh,
      options: {
        shape: {
          type: ShapeType.Rect,
          options: {
            length: 200000,
            width: 200000,
          },
        },
      },
    },
    {
      type: MaterialType.LibShader,
      options: {
        side: FrontSide,
        transparent: true,
        uniforms: {
          uSize1: 100,
          uSize2: 1000,
          uColor: new Color(0xffffff),
        },
        vertexShader: gridVertexShader,
        fragmentShader: gridFragmentShader,
        extensions: {
          derivatives: true,
        },
      },
    },
    root,
  );
}

function addModel(root: IContainer) {
  return gl.loadModel(
    {
      type: ModelType.GLTF,
      url: '/gltf/cube.gltf',
      onLoaded: gltf => {
        const object: Object3D = gltf.scene;
        object.traverse((object: any) => {
          if (object.material) {
            object.material = object.material.clone();
            if (object.material.map) {
              object.material.map.anisotropy = 16;
            }
          }
        });
        object.rotation.z = Math.PI / 2;
        object.scale.set(1000, 1000, 1000);
      },
    },
    root,
  );
}

function addShapeWithTexture(root: IContainer, material: IMaterialParams<MaterialType>) {
  const polygon = [
    new Vector2(0, 0),
    new Vector2(4800, 0),
    new Vector2(4800, 2800),
    new Vector2(0, 2800),
  ];
  const holePolygons: IPolygon2D[] = [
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

  return gl.createPrimitive(
    {
      type: PrimitiveType.ShapeMesh,
      options: {
        shape: {
          type: ShapeType.Polygon,
          options: {
            polygon,
          },
          holes: holePolygons.map(polygon => ({
            type: ShapeType.Polygon,
            options: {
              polygon,
            },
          })),
        },
        uvNormalizeOptions: {
          bb: 'AABB',
          axis: 'xy',
        },
      },
    },
    material,
    root,
  );
}

function addPolyLine(root: IContainer) {
  function getLinesByPoints(points: IPartialZPoint[], closed = false) {
    const lines: IPartialZLine3D[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      lines.push({
        startPoint: points[i],
        endPoint: points[i + 1],
      });
    }
    if (closed) {
      lines.push({
        startPoint: points[points.length - 1],
        endPoint: points[0],
      });
    }

    return lines;
  }
  const lines: IPartialZLine3D[] = getLinesByPoints(
    [
      {
        x: 0,
        y: 0,
      },
      {
        x: 1000,
        y: 0,
      },
      {
        x: 1000,
        y: 1000,
      },
      {
        x: 0,
        y: 1000,
      },
    ],
    true,
  );
  const polyLine = gl.createPrimitive(
    {
      type: PrimitiveType.PolyLineSegments,
      options: {
        lines,
      },
    },
    {
      type: MaterialType.LineBasic,
      options: {
        color: 0xff0000,
        vertexColors: false,
        transparent: true,
        // linewidth: 2,
        depthTest: false,
      },
    },
    root,
  );
  return polyLine;
}

export function init(container: HTMLElement, options: IInitOptions = {}) {
  const glType = options.GLType ?? GLType.ThreejsGL;
  // 每个页面使用独立的 gl 实例，避免 GL/GPU 之间的状态串扰
  gl = createGl(glType);

  const isGpu = glType === GLType.ThreejsGPU;
  const canvas = isGpu ? new ThreeDGpuCanvas(new Scene()) : new ThreeDCanvas(new Scene());
  canvas.mount(container);
  canvas.onAfterRender(() => {
    stats.update();
  });

  canvas.getCamera().zoom = 0.1;

  const root = gl.createContainer(canvas.getScene() as any as IObject3D);
  console.log(root);

  addLight(root);

  if (isGpu) {
    console.warn('[stage] GPU 模式暂不支持 LibShader/RawShader（Grid 演示），相关 demo 已跳过');
  }

  addPrism(root);
  const instancedPrism = addInstancedPrism(root);

  const instances = [];
  for (let i = 0; i < 100; i++) {
    for (let j = 0; j < 100; j++) {
      const instance = instancedPrism.createInstance();
      instance.setPosition({
        x: i * 5000,
        y: j * 3000,
        z: 0,
      });
      if (Math.random() > 0.5) {
        instance.dispose();
      }
      instances.push(instance);
    }
  }

  instancedPrism.updateGeometry({
    prism: {
      height: 1000,
      section: {
        type: ShapeType.Polygon,
        options: {
          polygon: [
            new Vector2(0, 0),
            new Vector2(4800, 0),
            new Vector2(4800, 2800),
            new Vector2(0, 2800),
          ],
        },
      },
    },
    uvNormalizeOptions: {
      bb: 'AABB',
      axis: 'xy',
    },
  });
  addCompound(root);
  addSphere(root);
  addGrid(root);
  addModel(root);
  const polyLine = addPolyLine(root);

  const brep = polyLine.getBrep();

  const brepLine = gl.createPrimitive(
    {
      type: PrimitiveType.BrepLineSegments,
      options: {
        brep,
        transform: {
          position: {
            x: 1000,
          },
        },
      },
    },
    {
      type: MaterialType.LineBasic,
      options: {
        color: 0xff0000,
        vertexColors: false,
        transparent: true,
        // linewidth: 2,
        depthTest: false,
      },
    },
    root,
  );

  // const shape1 = addShapeWithTexture(root, {
  //   type: MaterialType.MeshPbr,
  //   options: {
  //     color: 0xffffff,
  //     map: {
  //       type: TextureType.Image,
  //       options: {
  //         url: '/textures/matcap/matcap.png',
  //       },
  //     },
  //     bumpMap: {
  //       type: TextureType.Image,
  //       options: {
  //         url: '/textures/pbr/brick_bump.jpg',
  //       },
  //     },
  //   },
  // });

  // shape1.setPosition({
  //   x: 0,
  //   y: -5000,
  //   z: 1,
  // });
  // const shape2 = addShapeWithTexture(root, {
  //   type: MaterialType.MeshPbr,
  //   options: {
  //     color: 0xffffff,
  //     bumpMap: {
  //       type: TextureType.Image,
  //       options: {
  //         url: '/textures/pbr/brick_bump.jpg',
  //       },
  //     },
  //     map: {
  //       type: TextureType.Image,
  //       options: {
  //         url: '/textures/pbr/brick_diffuse.jpg',
  //       },
  //     },
  //     roughnessMap: {
  //       type: TextureType.Image,
  //       options: {
  //         url: '/textures/pbr/brick_roughness.jpg',
  //       },
  //     },
  //   },
  // });

  // shape2.setPosition({
  //   x: -5000,
  //   y: 0,
  //   z: 1,
  // });

  return () => {
    canvas.dispose();
  };
}
