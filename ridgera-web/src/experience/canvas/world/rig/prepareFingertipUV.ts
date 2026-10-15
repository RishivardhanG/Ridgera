import * as THREE from "three";

export function prepareFingertipUV(
  geometry: THREE.BufferGeometry,
  padWidth = 0.22,
  padLength = 0.28,
  fingerRadius = 0.09
): THREE.BufferGeometry {
  const posAttr = geometry.getAttribute("position");
  if (!posAttr) return geometry;

  const count = posAttr.count;
  const uvRidge = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);

    // Theta angle around finger X-axis, centered at normal +Y
    const theta = Math.atan2(z, y);
    const u = 0.5 + (theta * fingerRadius) / padWidth;
    const v = 0.5 + x / padLength;

    uvRidge[i * 2] = u;
    uvRidge[i * 2 + 1] = v;
  }

  geometry.setAttribute("uvRidge", new THREE.BufferAttribute(uvRidge, 2));
  return geometry;
}
