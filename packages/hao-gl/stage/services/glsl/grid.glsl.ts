export const gridVertexShader = `
varying vec3 worldPosition;
void main() {

     worldPosition = position;

     gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);

}
`;

export const gridFragmentShader = `
varying vec3 worldPosition;
uniform float uSize1;
uniform float uSize2;
uniform vec3 uColor;

float getGrid(float size) {

  vec2 r = worldPosition.xy / size;
  vec2 grid = abs(fract(r - 0.5) - 0.5) / fwidth(r);
  float line = min(grid.x, grid.y);

  return 1.0 - min(line, 1.0);
 }

void main() {
  float g1 = getGrid(uSize1);
  if (g1 <= 0.1) {
    discard;
    return;
  }
  float g2 = getGrid(uSize2);

  gl_FragColor = vec4(uColor.rgb, min(g1 * 0.7 + g2, 1.0));
  if ( gl_FragColor.a <= 0.0 ) discard;


}

`;
