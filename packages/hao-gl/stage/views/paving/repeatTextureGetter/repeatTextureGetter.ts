import { ShapeController } from '@hao/gl';
import { getBox2FromPolygon, getLWFromBox2 } from '../common/common.utils';
import { PavingMethod } from '../common/constants/paving.constant';
import type { IPavingEntity, IRepeatTextureInfo } from '../common/interfaces/paving.interface';
import { createContinueRepeatTextureSrc } from './pavingMethods/continueRepeat';
import { createCrossRepeatTextureSrc } from './pavingMethods/crossRepeat';
import { createThreeSixNineRepeatTextureSrc } from './pavingMethods/threeSixNineRepeat';
// import { createCanvas, loadImage } from 'canvas';

export interface ICreatePavingUnitRepeatTextureOptions {
  scale?: number;
}

const pavingMethod2RepeatTextureGetterMap = {
  [PavingMethod.Smear]: createSmearTextureSrc,
  [PavingMethod.ContinueRepeat]: createContinueRepeatTextureSrc,
  [PavingMethod.CrossRepeat]: createCrossRepeatTextureSrc,
  [PavingMethod.ThreeSixNineRepeat]: createThreeSixNineRepeatTextureSrc,
};
function createSmearTextureSrc(paving: IPavingEntity): IRepeatTextureInfo {
  const { shape, pavingLocation, pavingUnit } = paving;
  const polygon = ShapeController.getPolygonByShape(shape);
  const box2 = getBox2FromPolygon(polygon);
  const { length, width } = getLWFromBox2(box2);

  return {
    url: paving.pavingUnit.getTileUnits()[0].material.texturePaper[0] || '',
    length,
    width,
    rotation: pavingLocation.rotation,
    center: pavingLocation.center,
  };
}

export async function createRepeatTextureSrc(
  paving: IPavingEntity,
  options?: ICreatePavingUnitRepeatTextureOptions,
): Promise<IRepeatTextureInfo> {
  return pavingMethod2RepeatTextureGetterMap[paving.pavingMethod](paving);
}
