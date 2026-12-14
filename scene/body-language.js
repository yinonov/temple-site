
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

/** Lay `st` (bodyIntent's numbers, smoothed) over a skeleton the mixer posed; `b` bones by name, `w` weight 0 to 1. */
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
    group.localToWorld(group.worldToLocal(V.copy(A)).add(T.set(tgt[0], tgt[1], tgt[2]))); // the target, from the shoulder in the figure's frame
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
  }
}
