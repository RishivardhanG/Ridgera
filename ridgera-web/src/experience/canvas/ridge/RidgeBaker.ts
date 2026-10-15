import * as THREE from "three";
import { generateSingularities } from "./generateSingularities";
import {
  RIDGE_BAKE_VERTEX_SHADER,
  RIDGE_BAKE_FRAGMENT_SHADER,
} from "./ridgeBake.glsl";

export interface RidgeBakeResult {
  renderTarget: THREE.WebGLRenderTarget;
  texture: THREE.Texture;
  size: number;
}

export function bakeRidgeTexture(
  renderer: THREE.WebGLRenderer,
  size = 2048
): RidgeBakeResult {
  const isHalfFloatSupported = renderer.capabilities.isWebGL2;
  const targetType = isHalfFloatSupported
    ? THREE.HalfFloatType
    : THREE.UnsignedByteType;

  // Offscreen render target with mipmaps and maximum anisotropy per §2.2
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const renderTarget = new THREE.WebGLRenderTarget(size, size, {
    type: targetType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: true,
    anisotropy: Math.min(maxAniso, 16),
  });

  // Generate deterministic singularity sets for Print A and B
  const params = generateSingularities();

  const MAX_S = 64;
  const uSingAVectors: THREE.Vector3[] = [];
  const uSingBVectors: THREE.Vector3[] = [];

  for (let i = 0; i < MAX_S; i++) {
    uSingAVectors.push(
      new THREE.Vector3(
        params.singularitiesA[i * 3 + 0],
        params.singularitiesA[i * 3 + 1],
        params.singularitiesA[i * 3 + 2]
      )
    );
    uSingBVectors.push(
      new THREE.Vector3(
        params.singularitiesB[i * 3 + 0],
        params.singularitiesB[i * 3 + 1],
        params.singularitiesB[i * 3 + 2]
      )
    );
  }

  // Baking quad scene
  const bakeScene = new THREE.Scene();
  const bakeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeometry = new THREE.PlaneGeometry(2, 2);

  const bakeMaterial = new THREE.ShaderMaterial({
    vertexShader: RIDGE_BAKE_VERTEX_SHADER,
    fragmentShader: RIDGE_BAKE_FRAGMENT_SHADER,
    uniforms: {
      uSingA: { value: uSingAVectors },
      uNA: { value: params.countA },
      uSingB: { value: uSingBVectors },
      uNB: { value: params.countB },
      uCarrier: {
        value: new THREE.Vector4(
          params.thetaA,
          params.thetaB,
          params.lambdaA,
          params.lambdaB
        ),
      },
      uSeed: { value: new THREE.Vector2(params.seedA, params.seedB) },
    },
    depthTest: false,
    depthWrite: false,
  });

  const quadMesh = new THREE.Mesh(quadGeometry, bakeMaterial);
  bakeScene.add(quadMesh);

  // Render bake pass
  const prevTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(renderTarget);
  renderer.render(bakeScene, bakeCamera);
  renderer.setRenderTarget(prevTarget);

  // Clean up quad resources immediately
  quadGeometry.dispose();
  bakeMaterial.dispose();
  bakeScene.remove(quadMesh);

  return {
    renderTarget,
    texture: renderTarget.texture,
    size,
  };
}
