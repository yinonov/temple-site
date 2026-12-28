const m=Math.PI*2,c=7.2,y=.32,s=8.4,w=.42,l=.095,f=t=>Math.atan2(Math.sin(t),Math.cos(t));export const newSway=(t=0)=>({x:0,z:0,vx:0,vz:0,heading:t,vh:0,twist:0,wave:0});export function stepSway(t,{heading:e,speed:n,walk:v,dt:o,phase:u=0}){const x=-Math.sin(e)*n*l,r=-Math.cos(e)*n*l;if(!o)return Object.assign(t,{x,z:r,vx:0,vz:0,heading:e,vh:0,twist:0,wave:u*m});const i=Math.min(o,.2),h=Math.ceil(i/.02),a=i/h;for(let d=0;d<h;d+=1)t.vx+=(c*c*(x-t.x)-2*y*c*t.vx)*a,t.x+=t.vx*a,t.vz+=(c*c*(r-t.z)-2*y*c*t.vz)*a,t.z+=t.vz*a,t.vh+=(s*s*f(e-t.heading)-2*w*s*t.vh)*a,t.heading+=t.vh*a;return t.twist=Math.max(-.45,Math.min(.45,f(t.heading-e))),t.wave=(t.wave+i*(1.3+5.2*v))%m,t}export const hangs=t=>/^(garment\.(robe|sash)|dress\.(tunic|mantle|girdle|cloth|gold))/.test(t),swayUniforms=t=>({uStand:{value:new t.Vector4(0,0,0,1)},uHem:{value:new t.Vector4},uRound:{value:0}});export function setSway(t,e,{pos:n,scale:v,walk:o,step:u,heading:x,free:r}){const i=.044*o*Math.sin(m*u-.9),h=.028*o*Math.sin(2*m*u-.6),a=Math.sin(x),d=Math.cos(x);t.uStand.value.set(n.x,n.y,n.z,v),t.uHem.value.set((e.x+i*d+h*a)*r,(e.z-i*a+h*d)*r,e.twist*r,(.004+.028*o)*r),t.uRound.value=e.wave}export function clothSway(t,e=!0){const n=t.onBeforeCompile,v=t.customProgramCacheKey?.()??"";t.onBeforeCompile=(o,u)=>{n?.(o,u),Object.assign(o.uniforms,t.userData.sway),o.vertexShader=`uniform vec4 uStand; uniform vec4 uHem; uniform float uRound;
${o.vertexShader}`.replace("#include <skinning_vertex>",`#include <skinning_vertex>
	{
		vec3 at = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz - uStand.xyz;
		float hang = 1.0 - smoothstep( 0.22, 1.0, at.y / uStand.w ), r = max( length( at.xz ), 0.05 );
		vec2 out2 = at.xz / r;
		float far = length( uHem.xy ), wind = atan( out2.x, out2.y ) * 5.0 + at.y * 7.0 + uRound;
		// away from the body the cloth goes freely, toward it the legs hold it off
		vec2 off = uHem.xy * ( far > 0.0 ? mix( 0.3, 1.0, 0.5 + 0.5 * dot( out2, uHem.xy / far ) ) : 0.0 );
		off += out2 * uHem.w * ( 0.5 + 0.5 * sin( wind ) ) + uHem.z * vec2( at.z, - at.x );
		mat3 body = mat3( modelMatrix ); // turned and scaled only, so its inverse is this
		transformed += vec3( off.x, 0.0, off.y ) * body / vec3( dot( body[ 0 ], body[ 0 ] ), dot( body[ 1 ], body[ 1 ] ), dot( body[ 2 ], body[ 2 ] ) ) * hang;
${e?"		vNormal = normalize( vNormal - mat3( viewMatrix ) * vec3( out2.y, 0.0, - out2.x ) * ( uHem.w * 2.5 * cos( wind ) / r * hang ) );":""}
	}`)},t.customProgramCacheKey=()=>`${v}+sway${e?"":"-shadow"}`}
