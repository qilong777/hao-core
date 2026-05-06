import { createCanvas, getUrlByCanvas } from '../../common/common.utils';
import { getGapInfo } from '../../common/gapInfoGetter';
import type { IPavingEntity, IRepeatTextureInfo } from '../../common/interfaces/paving.interface';
import { drawOnePavingUnit, getPavingUnitInfo } from '../../common/pavingUnitInfoGetter';
import { getTileUnitInfoList } from '../../common/tileUnitInfoGetter';

/**
 * 根据铺贴对象的参数生成纹理
 */
export async function createCrossRepeatTextureSrc(
  paving: IPavingEntity,
): Promise<IRepeatTextureInfo> {
  const { pavingUnit, gap, pavingLocation } = paving;

  const { length: pavingUnitLength, width: pavingUnitWidth } = getPavingUnitInfo(pavingUnit);

  const max = 512;

  const scale = Math.min(max / pavingUnitLength, max / pavingUnitWidth, 1);

  const canvasLength = pavingUnitLength;
  const canvasWidth = pavingUnitWidth * 2;

  const pavingUnitCanvas = createCanvas(canvasLength * scale, canvasWidth * scale);
  const pavingUnitCanvasCtx = pavingUnitCanvas.getContext('2d')!;

  const tileUnitInfoList = await getTileUnitInfoList(pavingUnit.getTileUnits());

  const gapInfo = await getGapInfo(gap);
  pavingUnitCanvasCtx.scale(scale, scale);
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: -pavingUnitLength / 2, y: 0 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: pavingUnitLength / 2, y: 0 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: 0, y: pavingUnitWidth },
    { gapInfo, tileUnitInfoList },
  );

  const center = {
    ...pavingLocation.center,
  };
  center.y /= 2;

  const url = getUrlByCanvas(pavingUnitCanvas);

  return {
    url,
    length: canvasLength,
    width: canvasWidth,
    rotation: pavingLocation.rotation,
    center,
  };
}
