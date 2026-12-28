export const SPARK_MIN_PX=1.25,sparkFade=t=>Math.min(1,t/1.25)**2;export function trackHalfHeight(t,e){t.onBeforeRender=o=>{e.value=o.getContext().drawingBufferHeight/2}}export const SPARK_SIZE_GLSL=`
uniform float uHalfH;
varying float vFade;
float sparkPx(float metres, float depth) {
  float px = metres * projectionMatrix[1][1] * uHalfH / max(depth, 0.05);
  vFade = min(1.0, px / ${1.25.toFixed(2)}); vFade *= vFade;
  return max(px, ${1.25.toFixed(2)});
}`,SPARK_DOT_GLSL="float sparkDot() { float d = 1.0 - smoothstep(0.0, 1.0, length(gl_PointCoord - 0.5) * 2.0); return d * d; }";
