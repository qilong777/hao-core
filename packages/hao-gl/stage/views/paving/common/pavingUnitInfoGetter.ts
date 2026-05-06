import { ShapeController } from '@hao/gl';
import type { IPoint2 } from '@hao/math';
import { Box2, Vector2 } from 'three';
import { getLWFromBox2, setPathByPolygon } from './common.utils';
import { type IGapInfo } from './gapInfoGetter';
import type { IPavingUnit } from './interfaces/paving.interface';
import { type ITileUnitInfo } from './tileUnitInfoGetter';
export interface IPavingUnitInfo {
  length: number;
  width: number;
}

export function getPavingUnitInfo(pavingUnit: IPavingUnit) {
  const box2 = new Box2();
  pavingUnit.getTileUnits().forEach(tileUnit => {
    const { shapes } = tileUnit;
    shapes.forEach(shape => {
      const shapeInfo = ShapeController.getShapePolygonInfoByShape(shape);
      shapeInfo.polygon.forEach(point => {
        box2.expandByPoint(new Vector2(point.x, point.y));
      });
    });
  });

  return getLWFromBox2(box2);
}

export function drawOnePavingUnit(
  ctx: CanvasRenderingContext2D,
  position: IPoint2,
  pavingUnitInfo: {
    gapInfo: IGapInfo;
    tileUnitInfoList: ITileUnitInfo[];
  },
) {
  const box2 = new Box2();
  const { gapInfo, tileUnitInfoList } = pavingUnitInfo;
  tileUnitInfoList.forEach(info => {
    const { shapes, images } = info;
    const image = images[Math.floor(Math.random() * images.length)];
    shapes.forEach(shape => {
      const shapeInfo = ShapeController.getShapePolygonInfoByShape(shape);
      box2.makeEmpty();
      shapeInfo.polygon.forEach(point => {
        box2.expandByPoint(new Vector2(point.x, point.y));
      });

      const { length, width } = getLWFromBox2(box2);
      shapeInfo.polygon.forEach(point => {
        point.x -= box2.min.x - position.x;
        point.y -= box2.min.y - position.y;
      });
      ctx.restore();
      ctx.save();
      setPathByPolygon(ctx, shapeInfo.polygon);
      ctx.clip();
      ctx.drawImage(image, position.x, position.y, length, width);
      if (gapInfo.width > 0) {
        ctx.lineWidth = gapInfo.width;

        ctx.strokeStyle = ctx.createPattern(gapInfo.image, 'repeat')!;
        ctx.stroke();
      }
    });
  });
}
