import { createCanvas, getUrlByCanvas } from '../../common/common.utils';
import { getGapInfo } from '../../common/gapInfoGetter';
import type { IPavingEntity, IRepeatTextureInfo } from '../../common/interfaces/paving.interface';
import { drawOnePavingUnit, getPavingUnitInfo } from '../../common/pavingUnitInfoGetter';
import { getTileUnitInfoList } from '../../common/tileUnitInfoGetter';

/**
 * 根据铺贴对象的参数生成纹理
 */
export async function createThreeSixNineRepeatTextureSrc(
  paving: IPavingEntity,
): Promise<IRepeatTextureInfo> {
  const { pavingUnit, gap, pavingLocation } = paving;

  const { length: pavingUnitLength, width: pavingUnitWidth } = getPavingUnitInfo(pavingUnit);

  const max = 512;

  const scale = Math.min(max / pavingUnitLength, max / pavingUnitWidth, 1);

  const canvasLength = pavingUnitLength * 3;
  const canvasWidth = pavingUnitWidth * 3;

  const pavingUnitCanvas = createCanvas(canvasLength * scale, canvasWidth * scale);
  const pavingUnitCanvasCtx = pavingUnitCanvas.getContext('2d')!;

  const tileUnitInfoList = await getTileUnitInfoList(pavingUnit.getTileUnits());

  const gapInfo = await getGapInfo(gap);

  pavingUnitCanvasCtx.scale(scale, scale);
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: 0, y: pavingUnitWidth * 2 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: pavingUnitLength, y: pavingUnitWidth * 2 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: pavingUnitLength * 2, y: pavingUnitWidth * 2 },
    { gapInfo, tileUnitInfoList },
  );

  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (-pavingUnitLength / 3) * 2, y: pavingUnitWidth },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: pavingUnitLength / 3, y: pavingUnitWidth },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (pavingUnitLength / 3) * 4, y: pavingUnitWidth },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (pavingUnitLength / 3) * 7, y: pavingUnitWidth },
    { gapInfo, tileUnitInfoList },
  );

  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (-pavingUnitLength / 3) * 1, y: 0 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (pavingUnitLength / 3) * 2, y: 0 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (pavingUnitLength / 3) * 5, y: 0 },
    { gapInfo, tileUnitInfoList },
  );
  drawOnePavingUnit(
    pavingUnitCanvasCtx,
    { x: (pavingUnitLength / 3) * 8, y: 0 },
    { gapInfo, tileUnitInfoList },
  );

  const center = {
    ...pavingLocation.center,
  };
  center.y /= 3;
  const url = getUrlByCanvas(pavingUnitCanvas);

  return {
    url: url,
    length: canvasLength,
    width: canvasWidth,
    rotation: pavingLocation.rotation,
    center,
  };
}
