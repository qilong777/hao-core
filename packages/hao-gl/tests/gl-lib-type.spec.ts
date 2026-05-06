import { InstancedMeshPrimitive as GlInstancedMeshPrimitive } from '@/core/three/gl/instance/instancedMesh.primitive';
import { LineSegmentsPrimitive as GlLineSegmentsPrimitive } from '@/core/three/gl/primitive/lineSegments.primitive';
import { MeshPrimitive as GlMeshPrimitive } from '@/core/three/gl/primitive/mesh.primitive';
import { InstancedMeshPrimitiveGPU as GpuInstancedMeshPrimitive } from '@/core/three/gpu/instance/instancedMeshGPU.primitive';
import { LineSegmentsPrimitiveGPU as GpuLineSegmentsPrimitive } from '@/core/three/gpu/primitive/lineSegmentsGPU.primitive';
import { MeshPrimitiveGPU as GpuMeshPrimitive } from '@/core/three/gpu/primitive/meshGPU.primitive';
import {
  GL,
  GLType,
  MaterialType,
  PrimitiveType,
  ShapeType,
  type IMaterialParams,
  type IPrimitiveParams,
} from '@/index';
import { describe, expect, it } from 'vitest';

const brep = {
  vertices: [0, 0, 0, 1, 0, 0, 0, 1, 0],
  indices: [0, 1, 2],
};

function createPrimitiveParams(type: PrimitiveType): IPrimitiveParams<PrimitiveType> {
  switch (type) {
    case PrimitiveType.PolyLineSegments:
      return {
        type,
        options: {
          lines: [
            {
              startPoint: { x: 0, y: 0, z: 0 },
              endPoint: { x: 1, y: 1, z: 0 },
            },
          ],
        },
      } as IPrimitiveParams<PrimitiveType>;
    case PrimitiveType.EdgeLineSegments:
    case PrimitiveType.BrepLineSegments:
      return {
        type,
        options: { brep },
      } as IPrimitiveParams<PrimitiveType>;
    case PrimitiveType.ShapeMesh:
      return {
        type,
        options: {
          shape: {
            type: ShapeType.Rect,
            options: {
              length: 2,
              width: 1,
            },
          },
        },
      } as IPrimitiveParams<PrimitiveType>;
    case PrimitiveType.PrismMesh:
      return {
        type,
        options: {
          prism: {
            height: 1,
            section: {
              type: ShapeType.Rect,
              options: {
                length: 2,
                width: 1,
              },
            },
          },
        },
      } as IPrimitiveParams<PrimitiveType>;
    case PrimitiveType.SphereMesh:
      return {
        type,
        options: {
          sphere: {
            center: { x: 0, y: 0, z: 0 },
            radius: 1,
          },
        },
      } as IPrimitiveParams<PrimitiveType>;
    case PrimitiveType.BrepMesh:
      return {
        type,
        options: { brep },
      } as IPrimitiveParams<PrimitiveType>;
    case PrimitiveType.CompoundMesh:
      return {
        type,
        options: {
          primitives: [
            createPrimitiveParams(PrimitiveType.SphereMesh),
            createPrimitiveParams(PrimitiveType.BrepMesh),
          ],
        },
      } as IPrimitiveParams<PrimitiveType>;
    default:
      throw new Error(`Unsupported primitive type: ${type}`);
  }
}

function createMaterialParams(type: PrimitiveType): IMaterialParams {
  if (
    type === PrimitiveType.PolyLineSegments ||
    type === PrimitiveType.EdgeLineSegments ||
    type === PrimitiveType.BrepLineSegments
  ) {
    return {
      type: MaterialType.LineBasic,
      options: {
        color: 0xffffff,
      },
    };
  }

  return {
    type: MaterialType.MeshBasic,
    options: {
      color: 0xffffff,
    },
  };
}

describe('GL lib type routing', () => {
  it('should create GL primitives for all primitive types', () => {
    const gl = new GL(GLType.Threejs);

    for (const type of [
      PrimitiveType.PolyLineSegments,
      PrimitiveType.EdgeLineSegments,
      PrimitiveType.BrepLineSegments,
      PrimitiveType.ShapeMesh,
      PrimitiveType.PrismMesh,
      PrimitiveType.SphereMesh,
      PrimitiveType.BrepMesh,
      PrimitiveType.CompoundMesh,
    ]) {
      const primitive = gl.createPrimitive(createPrimitiveParams(type), createMaterialParams(type));
      expect(primitive).toBeTruthy();
      primitive.dispose();
    }
  });

  it('should create GPU primitives for all primitive types', () => {
    const gl = new GL(GLType.ThreejsGPU);

    for (const type of [
      PrimitiveType.PolyLineSegments,
      PrimitiveType.EdgeLineSegments,
      PrimitiveType.BrepLineSegments,
      PrimitiveType.ShapeMesh,
      PrimitiveType.PrismMesh,
      PrimitiveType.SphereMesh,
      PrimitiveType.BrepMesh,
      PrimitiveType.CompoundMesh,
    ]) {
      const primitive = gl.createPrimitive(createPrimitiveParams(type), createMaterialParams(type));
      expect(primitive).toBeTruthy();
      primitive.dispose();
    }
  });

  it('should route primitive constructors by gl type', () => {
    const glRenderer = new GL(GLType.Threejs);
    const gpuRenderer = new GL(GLType.ThreejsGPU);

    const glLine = glRenderer.createPrimitive(
      createPrimitiveParams(PrimitiveType.PolyLineSegments),
      createMaterialParams(PrimitiveType.PolyLineSegments),
    );
    const glMesh = glRenderer.createPrimitive(
      createPrimitiveParams(PrimitiveType.SphereMesh),
      createMaterialParams(PrimitiveType.SphereMesh),
    );

    const gpuLine = gpuRenderer.createPrimitive(
      createPrimitiveParams(PrimitiveType.PolyLineSegments),
      createMaterialParams(PrimitiveType.PolyLineSegments),
    );
    const gpuMesh = gpuRenderer.createPrimitive(
      createPrimitiveParams(PrimitiveType.SphereMesh),
      createMaterialParams(PrimitiveType.SphereMesh),
    );

    expect(glLine).toBeInstanceOf(GlLineSegmentsPrimitive);
    expect(glMesh).toBeInstanceOf(GlMeshPrimitive);
    expect(gpuLine).toBeInstanceOf(GpuLineSegmentsPrimitive);
    expect(gpuMesh).toBeInstanceOf(GpuMeshPrimitive);

    glLine.dispose();
    glMesh.dispose();
    gpuLine.dispose();
    gpuMesh.dispose();
  });

  it('should route instanced primitive constructors by gl type', () => {
    const glRenderer = new GL(GLType.Threejs);
    const gpuRenderer = new GL(GLType.ThreejsGPU);

    const glInstance = glRenderer.createInstancedPrimitive(
      createPrimitiveParams(PrimitiveType.SphereMesh),
      createMaterialParams(PrimitiveType.SphereMesh),
      2,
    );

    const gpuInstance = gpuRenderer.createInstancedPrimitive(
      createPrimitiveParams(PrimitiveType.SphereMesh),
      createMaterialParams(PrimitiveType.SphereMesh),
      2,
    );

    expect(glInstance).toBeInstanceOf(GlInstancedMeshPrimitive);
    expect(gpuInstance).toBeInstanceOf(GpuInstancedMeshPrimitive);

    glInstance.dispose();
    gpuInstance.dispose();
  });
});
