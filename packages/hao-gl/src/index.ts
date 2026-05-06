import { GLType } from '@/common/constants/common.constant';
import type {
  IContainer,
  IEntityObject,
  IMaterialParams,
  IObject3D,
  IPrimitiveParams,
  IPrimitiveType2Cons,
  IPrimitiveType2InstanceTypeMap,
} from '.';
import { PrimitiveType } from '.';
import {
  IInstancedMeshPrimitive,
  IPrimitiveType2InstancedMeshPrimitiveCons,
} from './core/base/instance/instance.interface';
import type { ILoadModelOptions, IModel } from './core/base/model/model.interface';
import { InstancedMeshPrimitive } from './core/three/gl/instance/instancedMesh.primitive';
import { ThreejsModel } from './core/three/gl/model/model';
import { ThreejsContainerObject } from './core/three/gl/object/container.object';
import { ThreejsEntityObject } from './core/three/gl/object/entity.object';
import { LineSegmentsPrimitive } from './core/three/gl/primitive/lineSegments.primitive';
import { MeshPrimitive } from './core/three/gl/primitive/mesh.primitive';
import { InstancedMeshPrimitiveGPU } from './core/three/gpu/instance/instancedMeshGPU.primitive';
import { ThreejsModelGPU } from './core/three/gpu/model/model.gpu';
import { ThreejsContainerObjectGPU } from './core/three/gpu/object/container.object.gpu';
import { ThreejsEntityObjectGPU } from './core/three/gpu/object/entity.object.gpu';
import { LineSegmentsPrimitiveGPU } from './core/three/gpu/primitive/lineSegmentsGPU.primitive';
import { MeshPrimitiveGPU } from './core/three/gpu/primitive/meshGPU.primitive';

export * from '@/common/constants';
export * from '@/common/interfaces';
export * from '@/common/utils';

export * from '@/core/base';
export * from '@/core/three';

export * from '@/core/three/gl/material/material.manager';
export * from '@/core/three/gl/material/texture.manager';

const threejsPrimitiveConsMap = {
  [PrimitiveType.PolyLineSegments]: LineSegmentsPrimitive<PrimitiveType.PolyLineSegments>,
  [PrimitiveType.EdgeLineSegments]: LineSegmentsPrimitive<PrimitiveType.EdgeLineSegments>,
  [PrimitiveType.BrepLineSegments]: LineSegmentsPrimitive<PrimitiveType.BrepLineSegments>,
  [PrimitiveType.ShapeMesh]: MeshPrimitive<PrimitiveType.ShapeMesh>,
  [PrimitiveType.PrismMesh]: MeshPrimitive<PrimitiveType.PrismMesh>,
  [PrimitiveType.SphereMesh]: MeshPrimitive<PrimitiveType.SphereMesh>,
  [PrimitiveType.BrepMesh]: MeshPrimitive<PrimitiveType.BrepMesh>,
  [PrimitiveType.CompoundMesh]: MeshPrimitive<PrimitiveType.CompoundMesh>,
};

const threejsInstancedPrimitiveConsMap = {
  [PrimitiveType.PolyLineSegments]: InstancedMeshPrimitive<PrimitiveType.PolyLineSegments>,
  [PrimitiveType.EdgeLineSegments]: InstancedMeshPrimitive<PrimitiveType.EdgeLineSegments>,
  [PrimitiveType.BrepLineSegments]: InstancedMeshPrimitive<PrimitiveType.BrepLineSegments>,
  [PrimitiveType.ShapeMesh]: InstancedMeshPrimitive<PrimitiveType.ShapeMesh>,
  [PrimitiveType.PrismMesh]: InstancedMeshPrimitive<PrimitiveType.PrismMesh>,
  [PrimitiveType.SphereMesh]: InstancedMeshPrimitive<PrimitiveType.SphereMesh>,
  [PrimitiveType.BrepMesh]: InstancedMeshPrimitive<PrimitiveType.BrepMesh>,
  [PrimitiveType.CompoundMesh]: InstancedMeshPrimitive<PrimitiveType.CompoundMesh>,
};

const threejsGpuPrimitiveConsMap = {
  [PrimitiveType.PolyLineSegments]: LineSegmentsPrimitiveGPU<PrimitiveType.PolyLineSegments>,
  [PrimitiveType.EdgeLineSegments]: LineSegmentsPrimitiveGPU<PrimitiveType.EdgeLineSegments>,
  [PrimitiveType.BrepLineSegments]: LineSegmentsPrimitiveGPU<PrimitiveType.BrepLineSegments>,
  [PrimitiveType.ShapeMesh]: MeshPrimitiveGPU<PrimitiveType.ShapeMesh>,
  [PrimitiveType.PrismMesh]: MeshPrimitiveGPU<PrimitiveType.PrismMesh>,
  [PrimitiveType.SphereMesh]: MeshPrimitiveGPU<PrimitiveType.SphereMesh>,
  [PrimitiveType.BrepMesh]: MeshPrimitiveGPU<PrimitiveType.BrepMesh>,
  [PrimitiveType.CompoundMesh]: MeshPrimitiveGPU<PrimitiveType.CompoundMesh>,
};

const threejsGpuInstancedPrimitiveConsMap = {
  [PrimitiveType.PolyLineSegments]: InstancedMeshPrimitiveGPU<PrimitiveType.PolyLineSegments>,
  [PrimitiveType.EdgeLineSegments]: InstancedMeshPrimitiveGPU<PrimitiveType.EdgeLineSegments>,
  [PrimitiveType.BrepLineSegments]: InstancedMeshPrimitiveGPU<PrimitiveType.BrepLineSegments>,
  [PrimitiveType.ShapeMesh]: InstancedMeshPrimitiveGPU<PrimitiveType.ShapeMesh>,
  [PrimitiveType.PrismMesh]: InstancedMeshPrimitiveGPU<PrimitiveType.PrismMesh>,
  [PrimitiveType.SphereMesh]: InstancedMeshPrimitiveGPU<PrimitiveType.SphereMesh>,
  [PrimitiveType.BrepMesh]: InstancedMeshPrimitiveGPU<PrimitiveType.BrepMesh>,
  [PrimitiveType.CompoundMesh]: InstancedMeshPrimitiveGPU<PrimitiveType.CompoundMesh>,
};

const GLType2PrimitiveConsMap = {
  [GLType.ThreejsGL]: threejsPrimitiveConsMap,
  [GLType.ThreejsGPU]: threejsGpuPrimitiveConsMap,
};

const GLType2InstancedPrimitiveConsMap = {
  [GLType.ThreejsGL]: threejsInstancedPrimitiveConsMap,
  [GLType.ThreejsGPU]: threejsGpuInstancedPrimitiveConsMap,
};

const GLType2EntityObjectCons: Record<
  GLType,
  abstract new <T>(...args: any[]) => IEntityObject<T>
> = {
  [GLType.ThreejsGL]: ThreejsEntityObject as any,
  [GLType.ThreejsGPU]: ThreejsEntityObjectGPU as any,
};

const GLType2ModelCons = {
  [GLType.ThreejsGL]: ThreejsModel,
  [GLType.ThreejsGPU]: ThreejsModelGPU,
};

const GLType2ContainerObject = {
  [GLType.ThreejsGL]: ThreejsContainerObject,
  [GLType.ThreejsGPU]: ThreejsContainerObjectGPU,
};

export class GL {
  constructor(private type = GLType.ThreejsGL) {}
  setGLType(type: GLType) {
    this.type = type;
  }

  private get primitiveConsMap() {
    return GLType2PrimitiveConsMap[this.type];
  }

  private get instancedPrimitiveConsMap() {
    return GLType2InstancedPrimitiveConsMap[this.type];
  }

  /** 实体对象基类 */
  get EntityObject() {
    return GLType2EntityObjectCons[this.type];
  }

  /** 异步加载模型 */
  loadModel(options: ILoadModelOptions, parent?: IObject3D): IModel {
    const Model = GLType2ModelCons[this.type];
    const model = new Model(options);
    parent?.add(model);
    return model;
  }

  /** 创建容器 */
  createContainer(parent?: IObject3D): IContainer {
    const container = new GLType2ContainerObject[this.type]();
    parent?.add(container);
    return container;
  }

  /**
   * @description:
   * 创建图元;
   * tips: 创建出来的图元，不用了需要调用dispose，不然材质不会释放
   *
   */
  createPrimitive<T extends PrimitiveType>(
    primitiveParams: IPrimitiveParams<T>,
    materialParams: IMaterialParams,
    parent?: IObject3D,
  ): IPrimitiveType2InstanceTypeMap[T] {
    const Cons = this.primitiveConsMap[primitiveParams.type] as any as IPrimitiveType2Cons<T>;
    const primitive = new Cons(primitiveParams as any, materialParams);
    parent?.add(primitive);
    return primitive;
  }

  /**
   * @description:
   * 创建实例化图元
   * tips: 创建出来的图元，不用了需要调用dispose，不然材质不会释放
   */
  createInstancedPrimitive<T extends PrimitiveType>(
    primitiveParams: IPrimitiveParams<T>,
    materialParams: IMaterialParams,
    initializeCount = 10,
    parent?: IObject3D,
  ): IInstancedMeshPrimitive<T> {
    const Cons = this.instancedPrimitiveConsMap[
      primitiveParams.type
    ] as any as IPrimitiveType2InstancedMeshPrimitiveCons<T>;
    const primitive = new Cons(primitiveParams as any, materialParams, initializeCount);
    parent?.add(primitive);
    return primitive;
  }
}
