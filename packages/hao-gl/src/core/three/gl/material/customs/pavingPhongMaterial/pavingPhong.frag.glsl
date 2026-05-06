// 目前的铺法有：连续直铺，工字铺，三六九铺
// 因此shader目前只支持这三种铺法，如果要考虑其他的铺法，可能需要更新代码。
// 但是renderInfo是不会存入后端的，因此shader参数更新，只需要更新业务代码对应的renderInfoGetter即可。

// 最大多边形顶点数，后续可以根据需求增加
const int MAX_POLYGON_VERTEX_COUNT = 4;
// 最大贴图数，后续可以根据需求增加
const int MAX_MAP_COUNT = 4;
// 涂抹
const int Smear = 0;
// 连续直铺
const int ContinueRepeat = 1;
// 工字铺
const int CrossRepeat = 2;
// 三六九铺
const int ThreeSixNineRepeat = 3;


// 铺法
uniform int pavingMethod;
// 缝隙贴图
uniform sampler2D gapMap;
// 缝隙宽度
uniform float gapWidth;
// 原始uv
varying vec2 vOriginMapUv;
// 第0张贴图，第1张贴图，第2张贴图，第3张贴图 （可能为空），后续可以根据需求增加
uniform sampler2D map0;
uniform sampler2D map1;
uniform sampler2D map2;
uniform sampler2D map3;
// 使用的贴图数量
uniform int mapCount;
// 最终起铺点
uniform vec2 position;
// 旋转角度，弧度制
uniform float rotation;
// 瓦片的多边形，局部坐标，后续可能会更加复杂
uniform vec2 polygon[MAX_POLYGON_VERTEX_COUNT];
// 多边形顶点数
uniform int vertexCount;

// 连续直铺，工字铺，三六九铺用到的字段
uniform float repeatLength;
uniform float repeatWidth;

// 根据点和多边形，以及多边形线宽度，判断该点是否要绘制
bool isPointOnPolygonBorder(vec2 point, vec2[MAX_POLYGON_VERTEX_COUNT] polygon, int num, float gapWidth) {
  if(gapWidth <= 0.0) {
    return false;
  }
  int minNum = min(num, MAX_POLYGON_VERTEX_COUNT);
  for (int i = 0; i < num; i++) {
    vec2 p1 = polygon[i];
    vec2 p2 = polygon[(i + 1) % num];
    vec2 v1 = p2 - p1;
    vec2 v2 = point - p1;
    // 计算point 到 p1->p2的距离 （抗锯齿）
    float crossVal = v1.x * v2.y - v1.y * v2.x;
    float dis = abs(crossVal / length(v1));

    if (dis > gapWidth) {
      continue;
    }
    return true;
  }
  return false;
}

// 生成随机数，目前是网上随机找的一个
int random(vec2 co, int num) {
  highp float a = 12.9898;
  highp float b = 78.233;
  highp float c = 43758.5453;
  highp float dt = dot(co.xy, vec2(a, b));
  highp float sn = mod(dt, 3.14);
  return int(mod(floor(sin(sn) * c), float(num)));
}

// 根据位置和旋转角度，生成变换矩阵
mat3 getTransformMat(vec2 position, float rotation) {
  return mat3(
    cos(rotation), sin(rotation), 0.0,
    -sin(rotation), cos(rotation), 0.0,
    position.x, position.y, 1.0
  );
}

vec4 getPavingColorByRepeatMethod(int splitTime){
  // 瓦片的世界坐标
  vec2[MAX_POLYGON_VERTEX_COUNT] tileWorldPolygon;

  mat3 transformMat = getTransformMat(position, rotation);

  // shape的uv坐标，和position一致
  vec2 worldPos = vOriginMapUv;

  // 将世界坐标转化为局部的坐标，方便计算行列
  vec2 pavingLocalPos = vec2(inverse(transformMat)* vec3(worldPos, 1.0));

  float yTimes = pavingLocalPos.y / repeatWidth;
  float row = floor(yTimes);
  float xTimes = pavingLocalPos.x / repeatLength ;
  float xOffsetTime = mod(row, float(splitTime)) / float(splitTime);
  float col = floor(xTimes - xOffsetTime);

  // 获取瓦片局部坐标的平移矩阵
  mat3 translateMat = mat3(
    1.0, 0.0, 0.0,
    0.0, 1.0, 0.0,
    repeatLength *(floor(xTimes) + xOffsetTime), repeatWidth * row, 1.0
  );
  // 计算瓦片最终的变换矩阵
  mat3 finalTransformMat = transformMat * translateMat;

  for (int i = 0; i < vertexCount; i++) {
    tileWorldPolygon[i] =  vec2(finalTransformMat * vec3(polygon[i], 1.0));
  }
  float halfLineWidth = gapWidth / 2.0;
  bool isOnBorder = isPointOnPolygonBorder(worldPos, tileWorldPolygon, vertexCount, halfLineWidth);
  vec4 color = vec4(0.0, 0.0, 0.0, 0.0);
  if (isOnBorder) {
    color =  texture2D(gapMap, vec2(fract(xTimes), fract(yTimes)));
  }  else{
    // 获取0-mapNum的随机整数
    int index = random(vec2(col, row), min(mapCount, MAX_MAP_COUNT));
    vec2 mapUv = vec2(fract(xTimes - xOffsetTime), fract(yTimes));

    if(index == 0){
      color = texture2D(map0, mapUv);
    }else if(index == 1){
      color = texture2D(map1, mapUv);
    }else if(index == 2){
      color = texture2D(map2, mapUv);
    }else if(index == 3){
      color = texture2D(map3, mapUv);
    }
  }
  return color;
}

// 获取铺贴的颜色
vec4 getPavingColor(){

  switch(pavingMethod){
    case Smear:
      return getPavingColorByRepeatMethod(1);
    case ContinueRepeat:
      return getPavingColorByRepeatMethod(1);
    case CrossRepeat:
      return getPavingColorByRepeatMethod(2);
    case ThreeSixNineRepeat:
      return getPavingColorByRepeatMethod(3);
  }
  return vec4(0.0, 0.0, 0.0, 0.0);
}

uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {
  #include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
  vec4 color = getPavingColor();
  diffuseColor *= color;
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
