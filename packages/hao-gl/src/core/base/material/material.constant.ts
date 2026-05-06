import {
  Color,
  DoubleSide,
  FrontSide,
  LessEqualDepth,
  TangentSpaceNormalMap,
  Vector2,
  type ColorRepresentation,
  type Side,
} from 'three';
import type { ITextureParams, TextureType } from './texture.interface';

export enum MaterialType {
  // 基础线材质
  LineBasic = 'LineBasic',
  // 虚线材质
  LineDashed = 'LineDashed',
  // 基础网格材质
  MeshBasic = 'MeshBasic',
  // 镜面网格材质
  MeshPhong = 'MeshPhong',
  // matCap材质
  MeshMatCap = 'MeshMatCap',
  // pbr材质
  MeshPbr = 'MeshPbr',
  /** 内部没有框架内置的attribute和uniform */
  RawShader = 'RawShader',
  /** 专为库使用的shader，提供框架内置的attribute和uniform */
  LibShader = 'LibShader',

  /** dlz材质 */
  // 铺贴材质
  PavingPhong = 'PavingPhong',
  PavingBasic = 'PavingBasic',
}

interface IBaseDefaultOptions {
  /** 透明度 */
  opacity: number;
  /** 是否透明 */
  transparent: boolean;
  /** 渲染的面 */
  side: Side;
  /** 是否根据color的attribute获取颜色（两点Color插值获取） */
  vertexColors: boolean;

  /** 是否启用偏移 */
  polygonOffset: boolean;
  /** 偏移系数 */
  polygonOffsetFactor: number;
  /** 偏移单位 */
  polygonOffsetUnits: number;
  /** 使用何种深度函数 */
  depthFunc: number;
  /** 是否开启深度测试 */
  depthTest: boolean;
  /** 是否开启深度写入 */
  depthWrite: boolean;
}

export const BaseDefaultOptions: IBaseDefaultOptions = {
  opacity: 1,
  transparent: false,
  side: FrontSide,
  // 是否使用顶点着色器
  vertexColors: false,
  // 是否使用多边形偏移
  polygonOffset: false,
  // 设置多边形偏移系数
  polygonOffsetFactor: 0,
  // 设置多边形偏移单位
  polygonOffsetUnits: 0,

  // 使用何种深度函数
  depthFunc: LessEqualDepth,
  // 是否在渲染此材质时启用深度测试
  depthTest: true,
  // 渲染此材质是否对深度缓冲区有任何影响
  depthWrite: true,
};

export const materialDefaultOptions = {
  [MaterialType.LineBasic]: {
    ...BaseDefaultOptions,
    color: new Color(0xffffff) as ColorRepresentation,
    linewidth: 1,
    worldUnits: false,
    side: DoubleSide as Side,
  },
  [MaterialType.LineDashed]: {
    ...BaseDefaultOptions,
    color: new Color(0xffffff) as ColorRepresentation,
    dashed: true,
    dashSize: 3,
    gapSize: 1,
    dashScale: 1,
    linewidth: 1,
    worldUnits: false,
    side: DoubleSide as Side,
  },
  [MaterialType.MeshBasic]: {
    ...BaseDefaultOptions,
    color: new Color(0xffffff) as ColorRepresentation,
    map: null as ITextureParams<TextureType> | null,
  },
  [MaterialType.MeshPhong]: {
    ...BaseDefaultOptions,
    specular: 0x111111,
    color: new Color(0xffffff) as ColorRepresentation,
    map: null as ITextureParams<TextureType> | null,

    emissive: new Color(0x000000) as ColorRepresentation,
    emissiveIntensity: 1,
    emissiveMap: null as ITextureParams<TextureType> | null,
  },
  [MaterialType.MeshMatCap]: {
    ...BaseDefaultOptions,
    color: new Color(0xffffff) as ColorRepresentation,
    map: null as ITextureParams<TextureType> | null,
    matcap: null as ITextureParams<TextureType> | null,

    bumpMap: null as ITextureParams<TextureType> | null,
    bumpScale: 1,

    normalMap: null as ITextureParams<TextureType> | null,
    normalMapType: TangentSpaceNormalMap,
    normalScale: new Vector2(1, 1),

    displacementMap: null as ITextureParams<TextureType> | null,
    displacementScale: 1,
    displacementBias: 0,

    alphaMap: null as ITextureParams<TextureType> | null,

    flatShading: false,
  },
  [MaterialType.MeshPbr]: {
    ...BaseDefaultOptions,
    color: new Color(0xffffff) as ColorRepresentation,

    roughness: 1,
    metalness: 0,

    map: null as ITextureParams<TextureType> | null,
    lightMap: null as ITextureParams<TextureType> | null,
    lightMapIntensity: 1,

    aoMap: null as ITextureParams<TextureType> | null,
    aoMapIntensity: 1,

    emissive: new Color(0x000000) as ColorRepresentation,
    emissiveIntensity: 1,
    emissiveMap: null as ITextureParams<TextureType> | null,

    bumpMap: null as ITextureParams<TextureType> | null,
    bumpScale: 1,

    normalMap: null as ITextureParams<TextureType> | null,
    normalMapType: TangentSpaceNormalMap,
    normalScale: new Vector2(1, 1),

    displacementMap: null as ITextureParams<TextureType> | null,
    displacementScale: 1,
    displacementBias: 0,

    roughnessMap: null as ITextureParams<TextureType> | null,

    metalnessMap: null as ITextureParams<TextureType> | null,

    alphaMap: null as ITextureParams<TextureType> | null,

    envMap: null as ITextureParams<TextureType> | null,
    envMapIntensity: 1.0,

    flatShading: false,

    anisotropyRotation: 0,
    anisotropyMap: null as ITextureParams<TextureType> | null,

    clearcoatMap: null as ITextureParams<TextureType> | null,
    clearcoatRoughness: 0.0,
    clearcoatRoughnessMap: null as ITextureParams<TextureType> | null,
    clearcoatNormalScale: new Vector2(1, 1),
    clearcoatNormalMap: null as ITextureParams<TextureType> | null,

    iridescenceMap: null as ITextureParams<TextureType> | null,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [100, 400],
    iridescenceThicknessMap: null as ITextureParams<TextureType> | null,

    sheenColor: new Color(0x000000),
    sheenColorMap: null as ITextureParams<TextureType> | null,
    sheenRoughness: 1.0,
    sheenRoughnessMap: null as ITextureParams<TextureType> | null,

    transmissionMap: null as ITextureParams<TextureType> | null,

    thickness: 0,
    thicknessMap: null as ITextureParams<TextureType> | null,
    attenuationDistance: Infinity,
    attenuationColor: new Color(1, 1, 1),

    specularIntensity: 1.0,
    specularIntensityMap: null as ITextureParams<TextureType> | null,
    specularColor: new Color(1, 1, 1),
    specularColorMap: null as ITextureParams<TextureType> | null,

    anisotropy: 0,
    clearcoat: 0,
    iridescence: 0,
    sheen: 0.0,
    transmission: 0,
  },
  [MaterialType.RawShader]: {
    ...BaseDefaultOptions,
    vertexShader: '',
    fragmentShader: '',
    /**
     * 如果传递map并且想要服用textureManager的话，需要在对象中传递useTextureManager: true，否则内部不在管理传递的map（直接传texture）
     * 方式一：
     * {
     *  map:Texture(外部管理)
     * }
     * 方式二：
     * {
     *  map:{
     *   useTextureManager: true,
     * } extends ITextureParams<TextureType>
     */
    uniforms: {} as Record<string, any>,
    extensions: {} as Record<string, any>,
    defines: {} as Record<string, any>,
  },
  [MaterialType.LibShader]: {
    ...BaseDefaultOptions,
    vertexShader: '',
    fragmentShader: '',
    /**
     * 如果传递map并且想要服用textureManager的话，需要在对象中传递useTextureManager: true，否则内部不在管理传递的map（直接传texture）
     * 方式一：
     * {
     *  map:Texture(外部管理)
     * }
     * 方式二：
     * {
     *  map:{
     *   useTextureManager: true,
     * } extends ITextureParams<TextureType>
     */
    uniforms: {} as Record<string, any>,
    extensions: {} as Record<string, any>,
    defines: {} as Record<string, any>,
  },

  [MaterialType.PavingPhong]: {
    ...BaseDefaultOptions,
    specular: 0x111111,
    color: new Color(0xffffff) as ColorRepresentation,

    uniforms: {} as Record<string, any>,
  },
  [MaterialType.PavingBasic]: {
    ...BaseDefaultOptions,
    color: new Color(0xffffff) as ColorRepresentation,
    uniforms: {} as Record<string, any>,
  },
};

export const ParamsName = [
  'color',
  'opacity',
  'transparent',
  'side',
  'vertexColors',
  'map',
  'polygonOffset',
  'polygonOffsetFactor',
  'polygonOffsetUnits',
  'depthFunc',
  'depthTest',
  'depthWrite',
  'dashSize',
  'gapSize',
  'scale',
  'specular',
  'size',
  'linewidth',
  'worldUnits',
  'dashed',
  'dashScale',
  'dashOffset',

  'vertexShader',
  'fragmentShader',
  'uniforms',
  'defines',
  'extensions',

  'matcap',
  'bumpMap',
  'bumpScale',
  'normalMap',
  'normalMapType',
  'normalScale',
  'displacementMap',
  'displacementScale',
  'displacementBias',
  'alphaMap',
  'flatShading',

  'roughness',
  'metalness',
  'lightMap',
  'lightMapIntensity',
  'aoMap',
  'aoMapIntensity',
  'emissive',
  'emissiveIntensity',
  'emissiveMap',
  'roughnessMap',
  'metalnessMap',
  'envMap',
  'envMapIntensity',
  'anisotropyRotation',
  'anisotropyMap',
  'clearcoatMap',
  'clearcoatRoughness',
  'clearcoatRoughnessMap',
  'clearcoatNormalScale',
  'clearcoatNormalMap',
  'iridescenceMap',
  'iridescenceIOR',
  'iridescenceThicknessRange',
  'iridescenceThicknessMap',
  'sheenColor',
  'sheenColorMap',
  'sheenRoughness',
  'sheenRoughnessMap',
  'transmissionMap',
  'thickness',
  'thicknessMap',
  'attenuationDistance',
  'attenuationColor',
  'specularIntensity',
  'specularIntensityMap',
  'specularColor',
  'specularColorMap',
  'anisotropy',
  'clearcoat',
  'iridescence',
  'sheen',
  'transmission',
];
