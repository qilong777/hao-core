import { loadImage } from './common.utils';
import type { IPavingGap } from './interfaces/paving.interface';

export interface IGapInfo {
  width: number;
  image: HTMLImageElement;
}

export async function getGapInfo(gap: IPavingGap) {
  const gapImage = await loadImage(gap.material.texturePaper[0] || '');
  return {
    width: gap.width,
    image: gapImage,
  };
}
