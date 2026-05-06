import type { IShape } from '@/index';
import { loadImage } from './common.utils';
import type { ITileUnit } from './interfaces/paving.interface';

export interface ITileUnitInfo {
  shapes: IShape[];
  images: HTMLImageElement[];
}

export async function getTileUnitInfoList(tileUnits: ITileUnit[]) {
  return await Promise.all(
    tileUnits.map(async tileUnit => {
      const { shapes } = tileUnit;
      const images = await Promise.all(
        tileUnit.material.texturePaper.map(url => {
          return loadImage(url);
        }),
      );
      return {
        shapes,
        images,
      };
    }),
  );
}
