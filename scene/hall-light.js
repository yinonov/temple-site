import*as m from"three";import{HEICHAL as i,floorY as E}from"../world/places.js";import{cubits as p}from"../world/units.js";const e=l=>Number(l).toFixed(4),d=E((i.x0+i.x1)/2,(i.z0+i.z1)/2)+.025,w=(i.z0+i.z1)/2;export const HALL={hallLamp:{value:new m.Vector4(0,0,0,0)},hallSpan:{value:0},hallDay:{value:new m.Color(0,0,0)},hallSun:{value:new m.Color(0,0,0)},hallSunDir:{value:new m.Vector3(1,0,0)}};const L=`
uniform vec4 hallLamp; uniform float hallSpan; uniform vec3 hallDay; uniform vec3 hallSun; uniform vec3 hallSunDir;
const vec3 HB0 = vec3( ${e(i.x0)}, ${e(d)}, ${e(i.z0)} ), HB1 = vec3( ${e(i.x1)}, ${e(d+p(40))}, ${e(i.z1)} );
const vec3 HLAMP = vec3( 1.0, 0.74, 0.43 ), HGOLD = vec3( 1.0, 0.85, 0.50 );
// What has bounced from wall to wall: less with the depth and the height for the day's, less with the height for the lamps'.
vec3 hallBounce( vec3 p ) {
  float deep = clamp( ( HB1.x - p.x ) / ( HB1.x - HB0.x ), 0.0, 1.0 ), high = clamp( ( p.y - HB0.y ) / ( HB1.y - HB0.y ), 0.0, 1.0 );
  return hallDay * mix( vec3( 1.0 ), HGOLD, 0.35 + 0.4 * deep ) * 0.40 * mix( 1.0, 0.62, deep ) * mix( 1.0, 0.45, high )
    + HLAMP * hallLamp.w * 0.095 * mix( 0.7, 1.0, deep ) * mix( 1.0, 0.2, sqrt( high ) );
}
float hallDoor( vec2 yz, float soft ) { // 1 where a point of the doorway's plane is open, soft at its edges
  vec2 d = vec2( ${e(p(10))} - abs( yz.x - ${e(d+p(10))} ), ${e(p(5))} - abs( yz.y - ${e(w)} ) );
  return smoothstep( - soft, soft, d.x ) * smoothstep( - soft, soft, d.y );
}
vec3 hallDiffuse( vec3 p, vec3 n ) {
  vec3 e = hallBounce( p ) * ( 0.8 + 0.2 * n.y );
  vec3 L = hallLamp.xyz - p; float d2 = dot( L, L ); L /= sqrt( d2 + 1e-4 );
  // The lamps' own bowls stand between the flames and what is under them.
  e += HLAMP * hallLamp.w * 1.5 * max( dot( n, L ) * 0.88 + 0.12, 0.0 ) / ( d2 + 0.5 ) * ( 1.0 - 0.8 * smoothstep( 0.45, 0.93, L.y ) );
  vec3 D = vec3( HB1.x, clamp( p.y, HB0.y + 2.0, HB0.y + 9.0 ), ${e(w)} ) - p; float dd = dot( D, D ); D /= sqrt( dd + 1e-4 );
  e += hallDay * 72.0 * max( D.x, 0.0 ) * max( dot( n, D ) * 0.9 + 0.1, 0.0 ) / ( 3.1416 * dd + 90.0 );
  if ( hallSunDir.x > 0.02 ) {
    float s = max( HB1.x - p.x, 0.0 ) / hallSunDir.x, soft = 0.03 + 0.006 * s; // the sun's half degree, and a little
    vec2 at = p.yz + hallSunDir.yz * s;
    e += hallSun * max( dot( n, hallSunDir ), 0.0 ) * hallDoor( at, soft ) * hallDoor( at + hallSunDir.yz * ( ${e(p(6))} / hallSunDir.x ), soft );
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
  // The curtain: how far off it the look passes, as a slope, against the mirror's blur, so that its edge is as soft seen aslant as straight.
  vec2 at = p.yz + r.yz * T.x, off = max( max( HB0.yz - at, at - HB1.yz ), 0.0 ) / max( T.x, 0.01 );
  float blur = 0.02 + rough * 0.7;
  if ( r.x < 0.0 ) c = mix( c, vec3( 0.10, 0.13, 0.36 ) * hallBounce( h ) * 2.0, 1.0 - smoothstep( - blur, blur, length( off ) ) );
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
`,B="vec3 hallP = cameraPosition - ( vec4( vViewPosition, 0.0 ) * viewMatrix ).xyz, hallN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ), hallV = normalize( cameraPosition - hallP );",$=`
{
  vec3 an = abs( hallN ), tu, tv; vec2 uv;
  if ( an.y > 0.5 ) { uv = hallP.xz - HB0.xz; tu = vec3( 1.0, 0.0, 0.0 ); tv = vec3( 0.0, 0.0, 1.0 ); }
  else if ( an.x > 0.5 ) { uv = hallP.zy - HB0.zy + 31.0; tu = vec3( 0.0, 0.0, 1.0 ); tv = vec3( 0.0, 1.0, 0.0 ); }
  else { uv = hallP.xy - HB0.xy + 67.0; tu = vec3( 1.0, 0.0, 0.0 ); tv = vec3( 0.0, 1.0, 0.0 ); }
  // Turned off the walls' own lines, each size by its own angle, so that no row of marks runs with the room.
  vec2 a = mat2( 0.83, 0.56, - 0.56, 0.83 ) * uv, c = mat2( 0.45, - 0.89, 0.89, 0.45 ) * uv;
  float px = max( max( length( dFdx( uv ) ), length( dFdy( uv ) ) ), 1e-5 );
  float near = 1.0 - smoothstep( 0.2, 0.7, px / BEAT_SIZE ), mid = 1.0 - smoothstep( 0.2, 0.7, px / 0.45 ), far = 1.0 - smoothstep( 0.2, 0.7, px / 1.3 );
  vec2 dish = hdish( a / BEAT_SIZE );
  vec2 swell = mat2( 0.83, - 0.56, 0.56, 0.83 ) * hslope( a / 1.3 + 5.0 ) * far + mat2( 0.45, 0.89, - 0.89, 0.45 ) * hslope( c / 0.45 ) * 0.7 * mid;
  vec2 tilt = swell * BEAT_SWELL + mat2( 0.83, - 0.56, 0.56, 0.83 ) * dish * BEAT_DEEP * near;
  hallN = normalize( hallN + tu * tilt.x + tv * tilt.y );
  hallRough += ( 1.0 - near ) * BEAT_DEEP * 1.2 + ( 1.0 - mid ) * BEAT_SWELL * 0.6;
  float tone = hn( c * 0.55 + 9.0 ) - 0.5;
  diffuseColor.rgb *= vec3( 1.0 + 0.10 * tone, 1.0 + 0.16 * tone, 1.0 + 0.30 * tone );
}`,P=`
vec2 h2( vec2 p ) { return fract( sin( vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ); }
// The hammer's marks round a point: the slope of their dishes, each run softly into the next, as a planishing hammer leaves them.
vec2 hdish( vec2 p ) {
  vec2 i = floor( p ), at = p - i, sum = vec2( 0.0 ); float all = 1e-4;
  for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) {
    vec2 o = vec2( float( x ), float( y ) ), j = h2( i + o ), r = at - o - j; float w = exp( - 6.0 * dot( r, r ) ) * ( 0.3 + fract( j.x * 7.3 + j.y * 3.1 ) );
    sum += r * w; all += w;
  }
  return sum / all;
}
vec2 hslope( vec2 p ) { // the slope of the noise hn
  vec2 i = floor( p ), t = p - i, u = t * t * ( 3.0 - 2.0 * t ), du = 6.0 * t * ( 1.0 - t );
  float a = hh( i ), b = hh( i + vec2( 1.0, 0.0 ) ), c = hh( i + vec2( 0.0, 1.0 ) ), k = a - b - c + hh( i + 1.0 );
  return du * vec2( b - a + k * u.y, c - a + k * u.x );
}
`,H=(l,a,r)=>{const o=l.onBeforeCompile,t=l.customProgramCacheKey?.()??"";return l.onBeforeCompile=(h,c)=>{o?.call(l,h,c),Object.assign(h.uniforms,HALL),r(h)},l.customProgramCacheKey=()=>`${t}|hall-${a}`,l},S=(l,a)=>{l.fragmentShader=l.fragmentShader.replace("void main() {",`${a}
void main() {`)};export function hallMaterial(l,{metal:a=0,rough:r=.5,bright:o=1,beaten:t=null}={}){return l.fog=!1,H(l,`in-${a}-${r}-${o}-${t?Object.values(t).join("-"):"plain"}`,h=>{S(h,`${L}${t?`#define BEAT_SIZE ${e(t.size)}
#define BEAT_DEEP ${e(t.deep)}
#define BEAT_SWELL ${e(t.swell)}
${P}`:""}`),h.fragmentShader=h.fragmentShader.replace("#include <lights_fragment_begin>","").replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>",`
        ${B}
        vec3 hallG = hallN; float hallRough = ${e(r)};
        ${t?$:""}
        reflectedLight.indirectDiffuse += diffuseColor.rgb * hallDiffuse( hallP, hallN ) * ${e((1-.86*a)*o)};
        ${a>0?`vec3 hallR = reflect( - hallV, hallN );
        ${t?"float hallIn = dot( hallR, hallG ); hallR = normalize( hallR + hallG * 0.5 * ( sqrt( hallIn * hallIn + 0.01 ) - hallIn ) ); // a dent seen aslant mirrors the hall, not the wall it is in":""}
        float hallE = pow( 1.0 - clamp( dot( hallN, hallV ), 0.0, 1.0 ), 5.0 );
        reflectedLight.indirectSpecular += mix( diffuseColor.rgb, vec3( 1.0 ), hallE * 0.6 ) * hallSeen( hallP, hallR, hallRough ) * ${e(a*o)};`:""}`)})}export const hallAware=l=>H(l,"aware",a=>{S(a,L),a.fragmentShader=a.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
    {
      ${B}
      if ( all( greaterThan( hallP, HB0 - 0.1 ) ) && all( lessThan( hallP, HB1 ) ) ) {
        reflectedLight.directDiffuse = reflectedLight.directSpecular = reflectedLight.indirectSpecular = vec3( 0.0 );
        reflectedLight.indirectDiffuse = material.diffuseColor * hallDiffuse( hallP, hallN );
      }
    }`)});const T=new m.Color;export function aimHall({lamps:l,at:a,gate:r,day:o,sun:t,dir:h,exposure:c}){let n=0,x=0,y=0,g=0,u=1/0,v=-1/0;l.forEach((s,z)=>{if(s>.01){const f=a[z];n+=s,x+=f.x*s,y+=f.y*s,g+=f.z*s,u=Math.min(u,f.x),v=Math.max(v,f.x)}}),n>0&&HALL.hallLamp.value.set(x/n,y/n+.03,g/n,.42*n**.8*(1-.35*o*r)/c),HALL.hallSpan.value=n>0?(v-u)/2:0,HALL.hallDay.value.setRGB(.86,.87,.9).lerp(T.copy(t.color),.25*o).multiplyScalar(r*(.015+.9*o)/c),HALL.hallSunDir.value.copy(h);const D=Math.min(1,Math.max(0,(h.y-.25)/.09));HALL.hallSun.value.copy(t.color).multiplyScalar(t.intensity*.55*r*D*o/c)}
