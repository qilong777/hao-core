import { Texture, Vector2 } from 'three';
import { cos, float, floor, fract, min, mod, sin, texture, uniform, uv, vec2 } from 'three/tsl';

/**
 * 与原 GLSL pavingBasic.frag.glsl 保持一致的输入 uniforms 形状：
 * - { value } 包装是 three.js IUniform 的标准结构
 */
export interface IRawPavingUniforms {
  /** 铺法 0=Smear/1=Continue/2=Cross/3=ThreeSixNine */
  pavingMethod?: { value: number };
  /** 起铺点（uv 空间） */
  position?: { value: Vector2 };
  /** 旋转角度，弧度 */
  rotation?: { value: number };
  /** 横向重复长度 */
  repeatLength?: { value: number };
  /** 纵向重复宽度 */
  repeatWidth?: { value: number };
  /** 实际生效贴图数 */
  mapCount?: { value: number };
  /** 缝隙宽度（uv 空间） */
  gapWidth?: { value: number };
  /** 4 张铺贴贴图 */
  map0?: { value: Texture };
  map1?: { value: Texture };
  map2?: { value: Texture };
  map3?: { value: Texture };
  /** 缝隙贴图 */
  gapMap?: { value: Texture };
  // polygon / vertexCount 在 TSL 版本中以 fract 网格距离近似，故未使用
  [k: string]: { value: any } | undefined;
}

/** 兜底贴图：保证缺省 uniforms 时也不会报空指针 */
const FALLBACK_TEXTURE = new Texture();

function pickTexture(u?: { value: Texture }): Texture {
  return u?.value ?? FALLBACK_TEXTURE;
}

/**
 * 把铺贴算法翻译成 TSL 节点：
 * 1. 把世界 uv 经 -rotation 旋转 + 平移得到瓦片局部坐标（不需要 mat3.invert）
 * 2. 由 row 与 pavingMethod 求 splitTime（1/2/3）→ xOffsetTime
 * 3. 通过 row, col 计算稳定的伪随机贴图索引
 * 4. 缝隙近似：fract 距离最近网格线小于 gapWidth/2 时显示 gapMap
 *
 * 注：原 GLSL 使用动态 polygon 顶点循环判断边界，TSL/WGSL 不擅长动态长度数组，
 *      此处用等价的网格线距离近似（视觉等同矩形瓦片场景）。
 */
export function buildPavingColorNodeGPU(uniforms: IRawPavingUniforms) {
  // 使用 condition.select(a, b) 代替 If()/toVar().assign()：If 依赖 TSL currentStack，
  // 在 colorNode 于材质构造阶段参与构图时可能尚未建立 stack，会抛
  // "Cannot read properties of null (reading 'If')"。select 为表达式节点，无此限制。

  const uPavingMethod = uniform(uniforms.pavingMethod?.value ?? 1, 'float');
  const uPosition = uniform(uniforms.position?.value ?? new Vector2(0, 0));
  const uRotation = uniform(uniforms.rotation?.value ?? 0, 'float');
  const uRepeatLength = uniform(uniforms.repeatLength?.value ?? 1, 'float');
  const uRepeatWidth = uniform(uniforms.repeatWidth?.value ?? 1, 'float');
  const uMapCount = uniform(uniforms.mapCount?.value ?? 1, 'float');
  const uGapWidth = uniform(uniforms.gapWidth?.value ?? 0, 'float');

  const map0Tex = texture(pickTexture(uniforms.map0));
  const map1Tex = texture(pickTexture(uniforms.map1));
  const map2Tex = texture(pickTexture(uniforms.map2));
  const map3Tex = texture(pickTexture(uniforms.map3));
  const gapTex = texture(pickTexture(uniforms.gapMap));

  const worldPos = uv();

  const c = cos(uRotation);
  const s = sin(uRotation);
  const dx = worldPos.x.sub(uPosition.x);
  const dy = worldPos.y.sub(uPosition.y);
  const localX = c.mul(dx).add(s.mul(dy));
  const localY = s.negate().mul(dx).add(c.mul(dy));

  const xTimes = localX.div(uRepeatLength);
  const yTimes = localY.div(uRepeatWidth);
  const row = floor(yTimes);

  // splitTime: pavingMethod==3 → 3，==2 → 2，否则 1
  const splitTime = uPavingMethod
    .equal(float(3))
    .select(float(3), uPavingMethod.equal(float(2)).select(float(2), float(1)));

  const xOffsetTime = mod(row, splitTime).div(splitTime);
  const col = floor(xTimes.sub(xOffsetTime));

  const dt = vec2(col, row).dot(vec2(12.9898, 78.233));
  const sn = mod(dt, 3.14);
  const rand = floor(sin(sn).mul(43758.5453));
  const usableMapCount = min(uMapCount, float(4));
  const idx = mod(rand, usableMapCount);

  const halfGap = uGapWidth.mul(0.5);
  const fX = fract(xTimes);
  const fY = fract(yTimes);
  const distToBorderX = min(fX, float(1).sub(fX));
  const distToBorderY = min(fY, float(1).sub(fY));
  const isOnBorder = distToBorderX.lessThan(halfGap).or(distToBorderY.lessThan(halfGap));

  const tileColor = idx
    .lessThan(float(1))
    .select(
      map0Tex,
      idx.lessThan(float(2)).select(map1Tex, idx.lessThan(float(3)).select(map2Tex, map3Tex)),
    );

  return isOnBorder.select(gapTex, tileColor);
}
