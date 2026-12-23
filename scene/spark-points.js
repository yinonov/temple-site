



export const SPARK_MIN_PX = 1.25;


export const sparkFade = (px) => Math.min(1, px / SPARK_MIN_PX) ** 2;





export function trackHalfHeight(points, uniform) {
  points.onBeforeRender = (renderer) => { uniform.value = renderer.getContext().drawingBufferHeight / 2; };
}


export const SPARK_SIZE_GLSL = `
uniform float uHalfH;
varying float vFade;
float sparkPx(float metres, float depth) {
  float px = metres * projectionMatrix[1][1] * uHalfH / max(depth, 0.05);
  vFade = min(1.0, px / ${SPARK_MIN_PX.toFixed(2)}); vFade *= vFade;
  return max(px, ${SPARK_MIN_PX.toFixed(2)});
}`;


export const SPARK_DOT_GLSL = `float sparkDot() { float d = 1.0 - smoothstep(0.0, 1.0, length(gl_PointCoord - 0.5) * 2.0); return d * d; }`;
