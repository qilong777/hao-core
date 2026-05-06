import {
  cos,
  float,
  floor,
  fract,
  If,
  min,
  mod,
  sin,
  texture,
  uniform,
  uv,
  vec2,
  vec4,
} from 'three/tsl';
import { Texture, Vector2 } from 'three';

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
  // 创建 TSL uniform 节点：实际值由 raw uniforms.value 提供，外部 mutate value 时需调用 .value 写入
  // float / vec2 类型的 uniform 都可由 TSL 自动推断
  const uPavingMethod = uniform(uniforms.pavingMethod?.value ?? 1, 'float');
  const uPosition = uniform(uniforms.position?.value ?? new Vector2(0, 0));
  const uRotation = uniform(uniforms.rotation?.value ?? 0, 'float');
  const uRepeatLength = uniform(uniforms.repeatLength?.value ?? 1, 'float');
  const uRepeatWidth = uniform(uniforms.repeatWidth?.value ?? 1, 'float');
  const uMapCount = uniform(uniforms.mapCount?.value ?? 1, 'float');
  const uGapWidth = uniform(uniforms.gapWidth?.value ?? 0, 'float');

  // 贴图取一次引用即可：texture(...) 内部使用 TextureNode，与渲染管线解耦；
  // 若业务需要换贴图，可外部直接修改 uniforms.mapN.value 后重建材质
  const map0Tex = texture(pickTexture(uniforms.map0));
  const map1Tex = texture(pickTexture(uniforms.map1));
  const map2Tex = texture(pickTexture(uniforms.map2));
  const map3Tex = texture(pickTexture(uniforms.map3));
  const gapTex = texture(pickTexture(uniforms.gapMap));

  // 进入 TSL setup：worldPos = uv 空间坐标
  const worldPos = uv();

  const c = cos(uRotation);
  const s = sin(uRotation);
  // 局部坐标 = R(-θ) * (worldPos - position)
  const dx = worldPos.x.sub(uPosition.x);
  const dy = worldPos.y.sub(uPosition.y);
  const localX = c.mul(dx).add(s.mul(dy));
  const localY = s.negate().mul(dx).add(c.mul(dy));

  const xTimes = localX.div(uRepeatLength);
  const yTimes = localY.div(uRepeatWidth);
  const row = floor(yTimes);

  // splitTime: pavingMethod==2 → 2，==3 → 3，其余 → 1
  const splitTime = float(1).toVar();
  If(uPavingMethod.equal(float(2)), () => {
    splitTime.assign(float(2));
  });
  If(uPavingMethod.equal(float(3)), () => {
    splitTime.assign(float(3));
  });

  const xOffsetTime = mod(row, splitTime).div(splitTime);
  const col = floor(xTimes.sub(xOffsetTime));

  // 伪随机索引：sin(dot) * 大常数 → floor → mod，与 GLSL 风格一致
  const dt = vec2(col, row).dot(vec2(12.9898, 78.233));
  const sn = mod(dt, 3.14);
  const rand = floor(sin(sn).mul(43758.5453));
  // mapCount 限制在 [1, 4]
  const usableMapCount = min(uMapCount, float(4));
  const idx = mod(rand, usableMapCount);

  // 缝隙近似：到最近网格线距离 < gapWidth/2 即视作缝隙
  const halfGap = uGapWidth.mul(0.5);
  const fX = fract(xTimes);
  const fY = fract(yTimes);
  const distToBorderX = min(fX, float(1).sub(fX));
  const distToBorderY = min(fY, float(1).sub(fY));
  const isOnBorder = distToBorderX.lessThan(halfGap).or(distToBorderY.lessThan(halfGap));

  // 最终颜色：根据是否在缝隙 + 随机索引选 4 张贴图之一
  const color = vec4(0, 0, 0, 1).toVar();
  If(isOnBorder, () => {
    color.assign(gapTex);
  }).Else(() => {
    If(idx.lessThan(float(1)), () => {
      color.assign(map0Tex);
    })
      .ElseIf(idx.lessThan(float(2)), () => {
        color.assign(map1Tex);
      })
      .ElseIf(idx.lessThan(float(3)), () => {
        color.assign(map2Tex);
      })
      .Else(() => {
        color.assign(map3Tex);
      });
  });

  return color;
}
