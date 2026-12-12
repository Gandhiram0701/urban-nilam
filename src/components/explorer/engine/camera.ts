/** Spherical-coordinate camera controller — see docs/feature-spec.md §4.4. */
import * as THREE from "three";

export type SphereState = { az: number; pol: number; zoom: number; target: THREE.Vector3; fit: number };

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function placeCamera(cam: THREE.PerspectiveCamera, pol: number, az: number, r: number, t: THREE.Vector3) {
  cam.position.set(
    t.x + r * Math.sin(pol) * Math.sin(az),
    t.y + r * Math.cos(pol),
    t.z + r * Math.sin(pol) * Math.cos(az),
  );
  cam.lookAt(t);
  cam.updateMatrixWorld();
}

export function fitRadius(
  cam: THREE.PerspectiveCamera,
  bounds: [number, number, number, number, number, number],
  aspect: number,
  pad: number,
): number {
  const [xmin, xmax, ymin, ymax, zmin, zmax] = bounds;
  const sx = xmax - xmin;
  const sy = ymax - ymin;
  const sz = zmax - zmin;
  const maxDim = Math.max(sx, sy, sz);
  const fov = (cam.fov * Math.PI) / 180;
  const r = maxDim / (2 * Math.tan(fov / 2));
  return (r / pad) * (aspect < 1 ? 1 / aspect : 1);
}

export function padForAspect(aspect: number): number {
  return aspect < 1.2 ? 0.9 : 0.78;
}
