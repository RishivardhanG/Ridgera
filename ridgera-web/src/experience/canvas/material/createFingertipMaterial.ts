import * as THREE from "three";
import {
  patchPhysicalMaterial,
  FingertipUniforms,
} from "./patchPhysical";

export interface FingertipMaterialInstance {
  material: THREE.MeshPhysicalMaterial;
  uniforms: FingertipUniforms;
}

export function createFingertipMaterial(
  ridgeTexture: THREE.Texture | null = null,
  ridgeSize = 2048
): FingertipMaterialInstance {
  const uniforms: FingertipUniforms = {
    uRidge: { value: ridgeTexture },
    uW: { value: new THREE.Vector4(1.0, 0.0, 0.0, 0.0) }, // [stealth, blur, jitter, mosaic]
    uWavefront: { value: 0.0 },
    uReveal: { value: 0.0 },
    uBump: { value: 1.0 },
    uFrame: { value: 0.0 },
    uRidgeSize: { value: ridgeSize },
    uTune: { value: new THREE.Vector3(0.055, 1.0, 11.0) }, // [sigmaUV, jitterPx, mosaicCells]
  };

  const baseMaterial = new THREE.MeshPhysicalMaterial({
    color: "#C4A493", // Warm skin tone, desaturated ~18%
    roughness: 0.46,
    metalness: 0.0,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color("#cfd8e3"),
    clearcoat: 0.08,
    clearcoatRoughness: 0.35,
    ior: 1.4,
    envMapIntensity: 1.0,
  });

  const material = patchPhysicalMaterial(baseMaterial, uniforms);

  return {
    material,
    uniforms,
  };
}
