export const textureBorderVertexGlsl = /* glsl */ `
#include <common>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vOriginMapUv;

void main() {
  vOriginMapUv = uv;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>

	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>

}

`;

export const textureBorderFragmentGlsl = /* glsl */ `
uniform vec3 diffuse;
uniform float opacity;
uniform float tileLength;
uniform float tileWidth;
uniform float gapDistance;
uniform vec3 gapColor;
uniform int paveType;
uniform sampler2D map;

varying vec2 vOriginMapUv;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

  #include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );

  vec2 originMapUv = vOriginMapUv;
  int row = int(originMapUv.y / tileWidth);
  if(originMapUv.y < 0.0) row -= 1;
  originMapUv.x += float(row) / float(paveType) * tileLength;

  float x = mod(originMapUv.x, tileLength);
  float y = mod(originMapUv.y, tileWidth);
  bool isOnBorder = x <= gapDistance || y <= gapDistance || x >= tileLength - gapDistance || y >= tileWidth - gapDistance;
  if (isOnBorder) {
    gl_FragColor = vec4(gapColor, 1.0);
  } else{
    vec2 realMapUv = vec2(x / tileLength, y / tileWidth);
    gl_FragColor = texture2D( map, realMapUv );
  }
}
`;
