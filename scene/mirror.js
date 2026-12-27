




import * as THREE from "three";

export function createFloorMirror(renderer, scene, floor, { y, room: [x0, x1, z0, z1], far = 45, width = 512 }) {
  const target = new THREE.WebGLRenderTarget(width, width * 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const eye = new THREE.PerspectiveCamera(), matrix = new THREE.Matrix4(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), up = new THREE.Vector3(), look = new THREE.Vector3();
  const uniforms = { mirrorTex: { value: target.texture }, mirrorMatrix: { value: matrix }, mirrorAmount: { value: 0 } };
  floor.material = floor.material.clone();
  floor.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace("void main() {", "uniform mat4 mirrorMatrix;\nvarying vec4 vMirror;\nvoid main() {")
      .replace("#include <project_vertex>", "#include <project_vertex>\n vMirror = mirrorMatrix * modelMatrix * vec4( transformed, 1.0 );");
    shader.fragmentShader = shader.fragmentShader.replace("void main() {", "uniform sampler2D mirrorTex;\nuniform float mirrorAmount;\nvarying vec4 vMirror;\nvoid main() {")
      .replace("#include <opaque_fragment>", `if ( mirrorAmount > 0.0 ) {
        float grazing = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.0 );
        vec3 seen = min( max( textureLod( mirrorTex, vMirror.xy / vMirror.w, 2.0 - 1.8 * grazing ).rgb, vec3( 0.0 ) ), vec3( 8.0 ) );
        outgoingLight = outgoingLight * ( 1.0 - 0.15 * mirrorAmount ) + seen * diffuseColor.rgb * mirrorAmount * ( 0.3 + 0.55 * grazing );
      }
      #include <opaque_fragment>`);
  };
  return {

    update(camera, on = true) {
      const p = camera.position, inside = Math.min(p.x - x0, x1 - p.x, p.z - z0, z1 - p.z);
      const amount = on && p.y > y ? Math.min(1, Math.max(0, inside / 1.5)) : 0; // it comes up over the first steps in
      uniforms.mirrorAmount.value = amount;
      if (!amount) return;
      camera.updateMatrixWorld();
      eye.position.set(p.x, 2 * y - p.y, p.z);
      camera.getWorldDirection(look); look.y = -look.y; look.add(eye.position);
      up.set(0, 1, 0).applyQuaternion(camera.quaternion); up.y = -up.y;
      eye.up.copy(up); // a camera of its own, not a flipped one, so that front faces stay front
      eye.lookAt(look);
      eye.far = far; eye.near = camera.near; eye.fov = camera.fov; eye.aspect = camera.aspect;
      eye.updateProjectionMatrix(); eye.updateMatrixWorld();
      matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      plane.set(up.set(0, 1, 0), -y).applyMatrix4(eye.matrixWorldInverse); // nothing under the floor is seen
      clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      const e = eye.projectionMatrix.elements;
      q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      clip.multiplyScalar(2 / clip.dot(q));
      e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
      const was = renderer.getRenderTarget(), shadows = renderer.shadowMap.needsUpdate;
      renderer.shadowMap.needsUpdate = false; // the frame's own drawing makes the shadow map
      floor.visible = false;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye);
      floor.visible = true;
      renderer.setRenderTarget(was); renderer.shadowMap.needsUpdate = shadows;
    },
    setAspect(w, h) { target.setSize(width, Math.max(64, Math.min(width * 2, Math.round((width * h) / w)))); },
  };
}
