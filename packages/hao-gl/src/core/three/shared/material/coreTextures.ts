import { TextureType } from '@/core/base/material/texture.interface';
import { Texture } from 'three';
import type { ICoreTexturesMap } from './interface';

/** 贴图侧 GL/GPU 共用，因此放到 shared */
export const coreTextures: ICoreTexturesMap = {
  [TextureType.Image]: Texture,
};
