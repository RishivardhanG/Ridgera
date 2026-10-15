import * as THREE from "three";
import { FINGERTIP_COMMON_CHUNK } from "./fingertip.chunks.glsl";

export interface FingertipUniforms {
  uRidge: { value: THREE.Texture | null };
  uW: { value: THREE.Vector4 }; // [stealth, blur, jitter, mosaic]
  uWavefront: { value: number };
  uReveal: { value: number };
  uBump: { value: number };
  uFrame: { value: number };
  uRidgeSize: { value: number };
  uTune: { value: THREE.Vector3 }; // [sigmaUV, jitterPx, mosaicCells]
}

export function patchPhysicalMaterial(
  material: THREE.MeshPhysicalMaterial,
  uniforms: FingertipUniforms
): THREE.MeshPhysicalMaterial {
  material.customProgramCacheKey = () => "ridgera-fingertip-v1";

  material.onBeforeCompile = (shader) => {
    // 1. Assign shared uniforms object
    Object.assign(shader.uniforms, uniforms);

    // 2. Vertex Shader Injections
    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      /* glsl */ `
      #include <common>
      attribute vec2 uvRidge;
      varying vec2 vUvR;
      varying float vDepthN;
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>",
      /* glsl */ `
      #include <uv_vertex>
      vUvR = uvRidge;
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      /* glsl */ `
      #include <project_vertex>
      vDepthN = clamp((-mvPosition.z - 0.2) / 0.5, 0.0, 1.0);
      `
    );

    // 3. Fragment Shader Injections
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <common>",
      /* glsl */ `
      #include <common>
      ${FINGERTIP_COMMON_CHUNK}
      `
    );

    // Color, Tone and Cavity AO (evaluated first so tone & h are available)
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      /* glsl */ `
      #include <color_fragment>
      float tone = 0.0;
      float h = surfaceHeight(vUvR, tone);
      diffuseColor.rgb *= (1.0 + tone);
      float cavityAO = mix(0.80, 1.0, h);
      diffuseColor.rgb *= cavityAO;
      `
    );

    // Roughness modulation (valleys rougher, crests glossier)
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      /* glsl */ `
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + (1.0 - h) * 0.16 - h * 0.08, 0.05, 0.95);
      `
    );

    // Ridge Normal Bump Perturbation
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      /* glsl */ `
      #include <normal_fragment_maps>
      normal = perturbNormalH(-vViewPosition, normal, vec2(dFdx(h), dFdy(h)) * uBump, faceDirection);
      `
    );

    // Subsurface Scattering (fake epidermal back-scatter)
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      /* glsl */ `
      #include <emissivemap_fragment>
      vec3 sssTint = vec3(0.85, 0.22, 0.14);
      vec3 vDir = normalize(-vViewPosition);
      float nDotV = max(dot(normal, vDir), 0.0);
      totalEmissiveRadiance += sssTint * pow(1.0 - nDotV, 3.0) * 0.35;
      `
    );
  };

  material.needsUpdate = true;
  return material;
}
