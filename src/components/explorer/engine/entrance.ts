import * as THREE from "three";

export function buildEntrance(center: { x: number; y: number }): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0xe9e3d1 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x8c7a5c });

  // Two columns
  const col = new THREE.BoxGeometry(2, 14, 2);
  const left = new THREE.Mesh(col, mat);
  const right = new THREE.Mesh(col, mat);
  left.position.set(-8, 7, 0);
  right.position.set(8, 7, 0);
  left.castShadow = right.castShadow = true;

  // Lintel
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(22, 2.5, 2.5), dark);
  lintel.position.set(0, 15, 0);
  lintel.castShadow = true;

  g.add(left, right, lintel);
  g.position.set(center.x, 0, center.y);
  return g;
}
