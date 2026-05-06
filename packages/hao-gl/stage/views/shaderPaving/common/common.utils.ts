import type { IPolygon2D } from '@/index';
import { Box2, ImageLoader, Vector2 } from 'three';
// import { CanvasRenderingContext2D } from 'canvas';

export function getLWFromBox2(box2: Box2) {
  return {
    length: box2.max.x - box2.min.x,
    width: box2.max.y - box2.min.y,
  };
}

export function getBox2FromPolygon(polygon: IPolygon2D) {
  const box = new Box2();
  polygon.forEach(point => {
    box.expandByPoint(new Vector2(point.x, point.y));
  });
  return box;
}

export function setPathByPolygon(ctx: CanvasRenderingContext2D, polygon: IPolygon2D) {
  ctx.moveTo(polygon[0].x, polygon[0].y);
  for (let i = 1; i < polygon.length; i++) {
    const point = polygon[i];
    ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const imageLoader = new ImageLoader();
export async function loadImage(src: string) {
  try {
    return await imageLoader.loadAsync(src);
  } catch (err) {
    return new Image();
  }
}

export function getUrlByCanvas(canvas: HTMLCanvasElement) {
  return canvas.toDataURL('image/jpeg');
}
