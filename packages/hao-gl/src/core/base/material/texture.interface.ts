import type { textureDefaultOptions } from './texture.constant';
export enum TextureType {
  Image = 'Image',
  // Data,
  // DataArray
  // ...
}

export type ITextureOptionsMap = typeof textureDefaultOptions;

type getOptionType<T extends TextureType> = ReturnType<() => ITextureOptionsMap[T]>;

export type ITextureOptions<T extends TextureType> = Partial<getOptionType<T>>;

export interface ITextureParams<T extends TextureType> {
  type: T;
  options: ITextureOptions<T>;
}

export type IUniformTextureOptions<T extends TextureType> = ITextureParams<T> & {
  useTextureManager: true;
};
