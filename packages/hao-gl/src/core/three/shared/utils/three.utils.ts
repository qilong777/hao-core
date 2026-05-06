import { ShaderMaterial, Texture, type Material, type Object3D } from 'three';
import type { IGeometry } from '../geometry/interface';

export class ThreeUtils {
  static disposeChildren(object3D?: Object3D) {
    if (!object3D) {
      return;
    }

    const children = [...object3D.children];
    for (let i = 0; i < children.length; i += 1) {
      const child = children[i] as any;

      if (typeof child.dispose === 'function') {
        child.dispose();
      } else {
        this.disposeObject3D(child);
      }
    }
    object3D.children.length = 0;
  }

  static disposeObject3D(object3D?: Object3D) {
    if (!object3D) {
      return;
    }
    object3D.traverse((item: any) => {
      // 内部对象自带 dispose 时优先交给子节点自行清理，避免重复释放共享资源
      if (item !== object3D && typeof item.dispose === 'function') {
        item.dispose();
        return;
      }
      if (item.geometry) {
        this.disposeGeometry(item.geometry);
      }

      if (item.material) {
        this.disposeMaterial(item.material);
      }
    });

    object3D.children.length = 0;
    object3D.parent?.remove(object3D);
  }

  static disposeGeometry(geometry: IGeometry) {
    geometry?.dispose();
  }

  static disposeMaterial(material: Material | Material[], isDisposeMap: boolean = true) {
    if (!material) {
      return;
    }
    const materials = Array.isArray(material) ? material : [material];
    materials.forEach(item => {
      if (isDisposeMap) {
        this.disposeTexture((item as any).map);
        this.disposeTexture((item as any).matcap);
        this.disposeTexture((item as any).bumpMap);
        this.disposeTexture((item as any).normalMap);
        this.disposeTexture((item as any).displacementMap);
        this.disposeTexture((item as any).alphaMap);
        this.disposeTexture((item as any).lightMap);
        this.disposeTexture((item as any).aoMap);
        this.disposeTexture((item as any).emissiveMap);
        this.disposeTexture((item as any).displacementMap);
        this.disposeTexture((item as any).roughnessMap);
        this.disposeTexture((item as any).metalnessMap);
        this.disposeTexture((item as any).envMap);
        this.disposeTexture((item as any).anisotropyMap);
        this.disposeTexture((item as any).clearcoatMap);
        this.disposeTexture((item as any).iridescenceMap);
        this.disposeTexture((item as any).sheenColorMap);
        this.disposeTexture((item as any).transmissionMap);
        this.disposeTexture((item as any).thicknessMap);
        this.disposeTexture((item as any).specularIntensityMap);
        this.disposeTexture((item as any).specularColorMap);

        if (item instanceof ShaderMaterial) {
          for (const key in item.uniforms) {
            if (Object.prototype.hasOwnProperty.call(item.uniforms, key)) {
              const element = item.uniforms[key];
              if (element.value instanceof Texture) {
                this.disposeTexture(element.value);
              }
            }
          }
        }
      }
      item.dispose();
    });
  }

  static disposeTexture(texture: Texture) {
    texture?.dispose();
  }
}
