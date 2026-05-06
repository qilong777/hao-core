import {
  ClampToEdgeWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RGBAFormat,
  UVMapping,
  UnsignedByteType,
  Vector2,
  type ColorSpace,
  type MagnificationTextureFilter,
  type Mapping,
  type MinificationTextureFilter,
  type PixelFormat,
  type TextureDataType,
  type Wrapping,
} from 'three';
import { TextureType } from './texture.interface';

interface IBaseTextureOptions {
  mapping?: Mapping;
  wrapS?: Wrapping;
  wrapT?: Wrapping;
  magFilter?: MagnificationTextureFilter;
  minFilter?: MinificationTextureFilter;
  format?: PixelFormat;
  type?: TextureDataType;
  anisotropy?: number;
  colorSpace?: ColorSpace;
  flipY?: boolean;
  offset?: Vector2;
  repeat?: Vector2;
  center?: Vector2;
  rotation?: number;
}

export const BaseDefaultTextureOptions: IBaseTextureOptions = {
  mapping: UVMapping,
  wrapS: ClampToEdgeWrapping,
  wrapT: ClampToEdgeWrapping,
  magFilter: LinearFilter,
  minFilter: LinearMipmapLinearFilter,
  format: RGBAFormat,
  type: UnsignedByteType,
  anisotropy: 1,
  colorSpace: NoColorSpace,
  flipY: true,
  offset: new Vector2(0, 0),
  repeat: new Vector2(1, 1),
  center: new Vector2(0, 0),
  rotation: 0,
};

export const textureDefaultOptions = {
  [TextureType.Image]: {
    ...BaseDefaultTextureOptions,
    url: '',
  },
};

export const TextureParamsKeys = [
  'mapping',
  'wrapS',
  'wrapT',
  'magFilter',
  'minFilter',
  'format',
  'type',
  'anisotropy',
  'colorSpace',
  'url',
  'flipY',
  'offset',
  'repeat',
  'center',
  'rotation',
];
