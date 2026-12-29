import*as p from"three";import{HEICHAL as i,floorY as B}from"../world/places.js";import{cubits as c}from"../world/units.js";const e=l=>Number(l).toFixed(4),x=B((i.x0+i.x1)/2,(i.z0+i.z1)/2)+.025,H=(i.z0+i.z1)/2;export const HALL={hallLamp:{value:new p.Vector4(0,0,0,0)},hallSpan:{value:0},hallDay:{value:new p.Color(0,0,0)},hallSun:{value:new p.Color(0,0,0)},hallSunDir:{value:new p.Vector3(1,0,0)}};const L=`
uniform vec4 hallLamp; uniform float hallSpan; uniform vec3 hallDay; uniform vec3 hallSun; uniform vec3 hallSunDir;
const vec3 HB0 = vec3( ${e(i.x0)}, ${e(x)}, ${e(i.z0)} ), HB1 = vec3( ${e(i.x1)}, ${e(x+c(40))}, ${e(i.z1)} );
const vec3 HLAMP = vec3( 1.0, 0.74, 0.43 ), HGOLD = vec3( 1.0, 0.85, 0.50 );
// What has bounced from wall to wall: less with the depth and the height for the day's, less with the height for the lamps'.
vec3 hallBounce( vec3 p ) {
  float deep = clamp( ( HB1.x - p.x ) / ( HB1.x - HB0.x ), 0.0, 1.0 ), high = clamp( ( p.y - HB0.y ) / ( HB1.y - HB0.y ), 0.0, 1.0 );
  return hallDay * mix( vec3( 1.0 ), HGOLD, 0.35 + 0.4 * deep ) * 0.40 * mix( 1.0, 0.62, deep ) * mix( 1.0, 0.45, high )
    + HLAMP * hallLamp.w * 0.095 * mix( 0.7, 1.0, deep ) * mix( 1.0, 0.2, sqrt( high ) );
}
float hallDoor( vec2 yz, float soft ) { // 1 where a point of the doorway's plane is open, soft at its edges
  vec2 d = vec2( ${e(c(10))} - abs( yz.x - ${e(x+c(10))} ), ${e(c(5))} - abs( yz.y - ${e(H)} ) );
  return smoothstep( - soft, soft, d.x ) * smoothstep( - soft, soft, d.y );
}
vec3 hallDiffuse( vec3 p, vec3 n ) {
  vec3 e = hallBounce( p ) * ( 0.8 + 0.2 * n.y );
  vec3 L = hallLamp.xyz - p; float d2 = dot( L, L ); L /= sqrt( d2 + 1e-4 );
  // The lamps' own bowls stand between the flames and what is under them.
  e += HLAMP * hallLamp.w * 1.5 * max( dot( n, L ) * 0.88 + 0.12, 0.0 ) / ( d2 + 0.5 ) * ( 1.0 - 0.8 * smoothstep( 0.45, 0.93, L.y ) );
  vec3 D = vec3( HB1.x, clamp( p.y, HB0.y + 2.0, HB0.y + 9.0 ), ${e(H)} ) - p; float dd = dot( D, D ); D /= sqrt( dd + 1e-4 );
  e += hallDay * 72.0 * max( D.x, 0.0 ) * max( dot( n, D ) * 0.9 + 0.1, 0.0 ) / ( 3.1416 * dd + 90.0 );
  if ( hallSunDir.x > 0.02 ) {
    float s = max( HB1.x - p.x, 0.0 ) / hallSunDir.x, soft = 0.03 + 0.006 * s; // the sun's half degree, and a little
    vec2 at = p.yz + hallSunDir.yz * s;
    e += hallSun * max( dot( n, hallSunDir ), 0.0 ) * hallDoor( at, soft ) * hallDoor( at + hallSunDir.yz * ( ${e(c(6))} / hallSunDir.x ), soft );
  }
  return e;
}
// What a surface at p sees in the direction r; rough blurs it.
vec3 hallSeen( vec3 p, vec3 r, float rough ) {
  vec3 v = mix( vec3( 1e-4 ), r, step( vec3( 1e-4 ), abs( r ) ) ), T = max( ( HB0 - p ) / v, ( HB1 - p ) / v );
  float t = max( min( T.x, min( T.y, T.z ) ), 0.0 ), soft = 0.05 + rough * t * 0.8;
  vec3 h = p + r * t, L = hallLamp.xyz - h;
  vec3 c = HGOLD * ( hallBounce( h ) * 2.1 + HLAMP * hallLamp.w * 1.3 / ( dot( L, L ) + 2.0 ) );
  // Low on the walls and on the floor the hall is dark, and high up it is dark again: that is what gives polished gold its edge.
  float hy = h.y - HB0.y;
  c *= mix( 0.22, 1.0, smoothstep( - soft, 2.6 + soft, hy ) ) * mix( 1.0, 0.4, smoothstep( 5.0, 17.0 + soft, hy ) );
  c = mix( c, vec3( 0.10, 0.13, 0.36 ) * hallBounce( h ) * 2.0, smoothstep( soft * 0.6, - soft * 0.6, h.x - HB0.x - 0.01 ) );
  float open = hallDoor( h.yz, soft ) * smoothstep( - 0.6 - soft, 0.0, h.x - HB1.x );
  c = mix( c, hallDay * mix( 0.75, 1.5, smoothstep( HB0.y + 1.0, HB0.y + 9.0, h.y ) ), open );
  L = hallLamp.xyz - p;
  float a = max( dot( L, r ), 0.02 );
  vec3 q = p + r * a - hallLamp.xyz; q.x -= clamp( q.x, - hallSpan, hallSpan );
  float w = rough * rough * 0.6 + 0.0022, near = dot( q, q ) / ( a * a );
  return c + HLAMP * min( hallLamp.w * 0.48 / ( ( a * a + 0.3 ) * ( 1.0 + 3.0 * hallSpan / ( a * sqrt( w ) + 0.3 ) ) * w ), 3.0 ) * exp( - near / w );
}
float hh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float hn( vec2 p ) { vec2 i = floor( p ), u = fract( p ); u = u * u * ( 3.0 - 2.0 * u ); return mix( mix( hh( i ), hh( i + vec2( 1.0, 0.0 ) ), u.x ), mix( hh( i + vec2( 0.0, 1.0 ) ), hh( i + 1.0 ), u.x ), u.y ); }
`,g="vec3 hallP = cameraPosition - ( vec4( vViewPosition, 0.0 ) * viewMatrix ).xyz, hallN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ), hallV = normalize( cameraPosition - hallP );",z=`
{
  vec3 an = abs( hallN ), tu, tv; vec2 uv;
  if ( an.y > 0.5 ) { uv = hallP.xz - HB0.xz; tu = vec3( 1.0, 0.0, 0.0 ); tv = vec3( 0.0, 0.0, 1.0 ); }
  else if ( an.x > 0.5 ) { uv = hallP.zy - HB0.zy; tu = vec3( 0.0, 0.0, 1.0 ); tv = vec3( 0.0, 1.0, 0.0 ); }
  else { uv = hallP.xy - HB0.xy; tu = vec3( 1.0, 0.0, 0.0 ); tv = vec3( 0.0, 1.0, 0.0 ); }
  uv /= ${e(c(1))};
  vec2 cell = floor( uv ), q = uv - cell, m = 0.5 - abs( q - 0.5 );
  float px = max( max( fwidth( uv.x ), fwidth( uv.y ) ), 1e-4 ), keep = 1.0 - smoothstep( 0.25, 0.9, px );
  vec2 tilt = ( vec2( hh( cell + 3.7 ), hh( cell + 9.1 ) ) - 0.5 ) * SHEET_TILT + ( q - 0.5 ) * SHEET_SWELL;
  float k = 7.0, fine = 1.0 - smoothstep( 0.02, 0.09, px ); // the hammer's marks, a hand's breadth apart, gone where they are too small to draw
  vec2 b = uv * k; float b0 = hn( b );
  tilt += vec2( hn( b + vec2( 0.35, 0.0 ) ) - b0, hn( b + vec2( 0.0, 0.35 ) ) - b0 ) * SHEET_BEAT * fine;
  float lip = max( 0.009, px * 0.7 ), e = min( m.x, m.y ), seam = ( 1.0 - smoothstep( lip * 0.4, lip * 1.4, e ) ) * min( 1.0, 0.012 / lip );
  tilt += ( 1.0 - smoothstep( 0.0, 0.045, m ) ) * sign( q - 0.5 ) * 0.5 * SHEET_SEAM * fine;
  // A small nail near each corner holds the sheet.
  vec2 pin = ( m - 0.06 ) * - sign( q - 0.5 ) / 0.02; float head = ( 1.0 - smoothstep( 0.8, 1.0, length( pin ) ) ) * SHEET_NAIL * ( 1.0 - smoothstep( 0.006, 0.02, px ) );
  tilt = mix( tilt, pin * 0.9, head );
  hallN = normalize( hallN + ( tu * tilt.x + tv * tilt.y ) * keep );
  diffuseColor.rgb *= ( 1.0 + ( hh( cell ) - 0.5 ) * 0.13 * keep ) * ( 1.0 - SHEET_SEAM * seam );
  hallShine *= 1.0 - 1.5 * SHEET_SEAM * seam;
}`,E=(l,t,n)=>{const o=l.onBeforeCompile,a=l.customProgramCacheKey?.()??"";return l.onBeforeCompile=(h,f)=>{o?.call(l,h,f),Object.assign(h.uniforms,HALL),n(h)},l.customProgramCacheKey=()=>`${a}|hall-${t}`,l},w=(l,t)=>{l.fragmentShader=l.fragmentShader.replace("void main() {",`${t}
void main() {`)};export function hallMaterial(l,{metal:t=0,rough:n=.5,bright:o=1,sheets:a=null}={}){return l.fog=!1,E(l,`in-${t}-${n}-${o}-${a?Object.values(a).join("-"):"plain"}`,h=>{w(h,`${L}${a?`#define SHEET_TILT ${e(a.tilt)}
#define SHEET_SWELL ${e(a.swell)}
#define SHEET_BEAT ${e(a.beat)}
#define SHEET_SEAM ${e(a.seam)}
#define SHEET_NAIL ${e(a.nail)}
`:""}`),h.fragmentShader=h.fragmentShader.replace("#include <lights_fragment_begin>","").replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>",`
        ${g}
        float hallShine = 1.0;
        ${a?z:""}
        reflectedLight.indirectDiffuse += diffuseColor.rgb * hallDiffuse( hallP, hallN ) * ${e((1-.86*t)*o)};
        ${t>0?`float hallE = pow( 1.0 - clamp( dot( hallN, hallV ), 0.0, 1.0 ), 5.0 );
        reflectedLight.indirectSpecular += mix( diffuseColor.rgb, vec3( 1.0 ), hallE * 0.6 ) * hallSeen( hallP, reflect( - hallV, hallN ), ${e(n)} ) * ${e(t*o)} * hallShine;`:""}`)})}export const hallAware=l=>E(l,"aware",t=>{w(t,L),t.fragmentShader=t.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
    {
      ${g}
      if ( all( greaterThan( hallP, HB0 - 0.1 ) ) && all( lessThan( hallP, HB1 ) ) ) {
        reflectedLight.directDiffuse = reflectedLight.directSpecular = reflectedLight.indirectSpecular = vec3( 0.0 );
        reflectedLight.indirectDiffuse = material.diffuseColor * hallDiffuse( hallP, hallN );
      }
    }`)});const T=new p.Color;export function aimHall({lamps:l,at:t,gate:n,day:o,sun:a,dir:h,exposure:f}){let r=0,d=0,y=0,S=0,u=1/0,v=-1/0;l.forEach((s,$)=>{if(s>.01){const m=t[$];r+=s,d+=m.x*s,y+=m.y*s,S+=m.z*s,u=Math.min(u,m.x),v=Math.max(v,m.x)}}),r>0&&HALL.hallLamp.value.set(d/r,y/r+.03,S/r,.42*r**.8*(1-.35*o*n)/f),HALL.hallSpan.value=r>0?(v-u)/2:0,HALL.hallDay.value.setRGB(.86,.87,.9).lerp(T.copy(a.color),.25*o).multiplyScalar(n*(.015+.9*o)/f),HALL.hallSunDir.value.copy(h);const D=Math.min(1,Math.max(0,(h.y-.25)/.09));HALL.hallSun.value.copy(a.color).multiplyScalar(a.intensity*.55*n*D*o/f)}
