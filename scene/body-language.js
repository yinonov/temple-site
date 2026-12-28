
import * as THREE from "three";

const up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), T = new THREE.Vector3();
const N = new THREE.Vector3(), P = new THREE.Vector3(), Bn = new THREE.Vector3(), V = new THREE.Vector3(), axis = new THREE.Vector3();
const q = new THREE.Quaternion(), qa = new THREE.Quaternion(), qw = new THREE.Quaternion(), qp = new THREE.Quaternion();
function turnWorld(bone, rot) {
  bone.getWorldQuaternion(qw); bone.parent.getWorldQuaternion(qp);
  bone.quaternion.copy(qp.invert().multiply(rot).multiply(qw));
  bone.updateMatrixWorld(true);
}
function turnFromTo(bone, from, to) { q.setFromUnitVectors(from.normalize(), to.normalize()); turnWorld(bone, q); }

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();

export const TUBE = new THREE.Vector3(0, 0.16, 1).normalize();

function frame(g, side) {
  const m = side === "R" ? 1 : -1;
  Y.set(g.d[0] * m, g.d[1], g.d[2]).normalize(); X.set(g.p[0] * m, g.p[1], g.p[2]); X.addScaledVector(Y, -X.dot(Y)).normalize();
}

export function inGrip(g, side, out) { frame(g, side); return out.copy(Y).multiplyScalar(0.088).addScaledVector(X, 0.016 + (g.r ?? 0)); }
function grip(b, group, side, g, k) {
  frame(g, side);
  const m = side === "R" ? 1 : -1, hand = b[`hand${side}`], fingers = b[`fingers${side}`], thumb = b[`thumb${side}`];
  X.multiplyScalar(m); Z.crossVectors(X, Y);
  q.setFromRotationMatrix(M.makeBasis(X, Y, Z)).premultiply(group.quaternion);
  hand.parent.getWorldQuaternion(qp);
  hand.quaternion.slerp(qp.invert().multiply(q), k);
  fingers.quaternion.slerp(q.setFromAxisAngle(axis.set(0, 0, 1), -m * g.c), k);
  thumb.quaternion.premultiply(q.setFromAxisAngle(axis.set(0, 1, 0), -m * g.t * k));
  hand.updateMatrixWorld(true);
}


export function applyBody(lv, b, group, st, w) {
  lv.root.updateMatrixWorld(true);
  const h = group.rotation.y, intent = st;
  if (intent.lean > 0) for (const [n, k] of [[b.spine1, 0.55], [b.spine2, 0.45]]) { axis.set(Math.cos(h), 0, -Math.sin(h)); turnWorld(n, q.setFromAxisAngle(axis, intent.lean * k * w)); }

  const yaw = intent.yaw * w, pitch = intent.pitch * w;
  if (Math.abs(yaw) + Math.abs(pitch) > 0.002) {
    let acc = 0;
    for (const [n, k] of [[b.spine2, 0.2], [b.neck, 0.35], [b.head, 0.45]]) {
      acc += yaw * k;
      axis.set(Math.cos(h + acc), 0, -Math.sin(h + acc));
      turnWorld(n, q.setFromAxisAngle(up, yaw * k).premultiply(qa.setFromAxisAngle(axis, pitch * k)));
    }
  }

  for (const [side, tgt, wt, out] of [["R", intent.R, intent.wR, -1], ["L", intent.L, intent.wL, 1]]) {
    const k = (wt ?? 0) * w;
    if (!tgt || k < 0.01) continue;
    const ua = b[`upperarm${side}`], fa = b[`forearm${side}`], ha = b[`hand${side}`];
    ua.getWorldPosition(A); fa.getWorldPosition(B); ha.getWorldPosition(C);
    const g = intent[`g${side}`], held = intent[`h${side}`] ?? 0; // `held`: from the empty hand to the closed one
    if (g?.m && held > 0.5) V.set(0, 0.055, 0.125).addScaledVector(TUBE, g.m).applyQuaternion(group.quaternion).add(b.head.getWorldPosition(T)); // along the trumpet, from the lips
    else group.localToWorld(group.worldToLocal(V.copy(A)).add(T.set(tgt[0], tgt[1], tgt[2]))); // the target, from the shoulder in the figure's frame
    if (g) V.sub(inGrip(g, side, T).multiplyScalar(held).applyQuaternion(group.quaternion)); // what is held is there; the wrist is this far behind it
    T.copy(C).lerp(V, k);
    const l1 = A.distanceTo(B), l2 = B.distanceTo(C), reach = Math.min(A.distanceTo(T), (l1 + l2) * 0.995);
    N.copy(T).sub(A).normalize();
    P.set(out * 0.5, -0.7, -0.45).applyQuaternion(group.quaternion); // the elbow's side
    P.addScaledVector(N, -P.dot(N)).normalize();
    const a = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    Bn.copy(A).addScaledVector(N, a).addScaledVector(P, hh);
    turnFromTo(ua, B.clone().sub(A), Bn.clone().sub(A));
    fa.getWorldPosition(B); ha.getWorldPosition(C);
    turnFromTo(fa, C.clone().sub(B), T.clone().sub(B));
    if (g) grip(b, group, side, g, k * held);
  }
}
