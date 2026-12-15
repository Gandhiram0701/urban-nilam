import * as THREE from "three";

export function pickFromEvent(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  raycaster: THREE.Raycaster,
  targets: THREE.Object3D[],
  event: { clientX: number; clientY: number },
): THREE.Intersection | null {
  const rect = canvas.getBoundingClientRect();
  const v = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -(((event.clientY - rect.top) / rect.height) * 2 - 1),
  );
  raycaster.setFromCamera(v, camera);
  const hits = raycaster.intersectObjects(targets, false);
  return hits[0] ?? null;
}
