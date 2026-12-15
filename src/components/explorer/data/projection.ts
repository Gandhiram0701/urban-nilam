/**
 * Projection between real-world (lat/lon + bearing) and site-local feet.
 * The extractor already produces site-local-feet, so this is only used when
 * a project wants to compare/draw a real-world anchor on the ground plane.
 * Matches docs/feature-spec.md §3.2.
 */

const M_PER_FT = 0.3048;

export type Front = { lat: number; lon: number; bearing: number };

export function makeProjection(front: Front, origin: [number, number] = [0, 0]) {
  const dec = (front.bearing * Math.PI) / 180;
  const cos = Math.cos(dec);
  const sin = Math.sin(dec);

  // Approximate equirectangular projection for the small areas involved.
  const latToM = 111_320;
  const lonToM = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180);

  const refE = front.lon * lonToM(front.lat);
  const refN = front.lat * latToM;

  return {
    toPlan(lat: number, lon: number): [number, number] {
      const E = lon * lonToM(lat);
      const N = lat * latToM;
      const dE = (E - refE) / M_PER_FT;
      const dN = (N - refN) / M_PER_FT;
      return [origin[0] + cos * dE - sin * dN, origin[1] + sin * dE + cos * dN];
    },
    toMap(x: number, y: number): [number, number] {
      const u = x - origin[0];
      const v = y - origin[1];
      const E = (cos * u + sin * v) * M_PER_FT;
      const N = (-sin * u + cos * v) * M_PER_FT;
      return [front.lat + N / latToM, front.lon + E / lonToM(front.lat)];
    },
  };
}
