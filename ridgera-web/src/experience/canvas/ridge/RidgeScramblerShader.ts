import * as THREE from "three";

/**
 * Custom GLSL Shader for the 3D Fingerprint Dermal Surface
 * 
 * Implements real-time procedural friction ridge synthesis with smooth
 * scroll-scrubbed mathematical phase-field scrambling between
 * authentic Print A (raw capture) and scrambled Print B (Ridgera cloaked).
 */
export const RidgeScramblerShader = {
  uniforms: {
    uTime: { value: 0 },
    uScrambleProgress: { value: 0.0 }, // 0.0 = Raw authentic whorl, 1.0 = Scrambled Ridgera phase
    uScanProgress: { value: -1.0 },     // -1.0 = inactive, 0.0 to 1.0 = scan beam position
    uScanColor: { value: new THREE.Color("#FF3B30") }, // Red = threat, Green = defended
    uDisplacementScale: { value: 0.08 }, // Physical 3D ridge height
    uBaseSkinColor: { value: new THREE.Color("#B8856E") }, // Natural epidermal tone
    uRidgeColor: { value: new THREE.Color("#D4A58E") },    // Ridge crest tone
    uValleyColor: { value: new THREE.Color("#8E5A44") },   // Valley shadow tone
    uRimColor: { value: new THREE.Color("#00F0A8") },      // Cyber rim sheen
    uRimIntensity: { value: 0.6 },
    uRoughness: { value: 0.35 },
  },

  vertexShader: `
    uniform float uTime;
    uniform float uScrambleProgress;
    uniform float uDisplacementScale;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    varying float vRidgeHeight;

    // Fast 2D procedural hash
    float hash21(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    // Analytical friction ridge field calculation
    float getRidgeField(vec2 uv, float scramble) {
      vec2 center = vec2(0.5, 0.46);
      vec2 d = uv - center;
      
      // Elliptical radial distance
      float rA = sqrt(d.x * d.x * 1.35 + d.y * d.y * 0.95);
      float thetaA = atan(d.y, d.x);

      // Print A: Authentic concentric whorl pattern
      float freqA = 48.0;
      float phaseA = rA * freqA * 6.2831853;
      phaseA += 0.35 * sin(3.0 * thetaA) * rA * 10.0;
      phaseA += 0.25 * sin(12.0 * uv.x + 16.0 * uv.y);

      // Print B: Ridgera synthetic phase perturbation
      // Rotated carrier + Poisson singularity vortices (core & delta)
      float cosRot = cos(0.55);
      float sinRot = sin(0.55);
      vec2 dRot = vec2(d.x * cosRot - d.y * sinRot, d.x * sinRot + d.y * cosRot);
      float rB = sqrt(dRot.x * dRot.x * 1.2 + dRot.y * dRot.y * 1.1);

      vec2 corePos = vec2(0.44, 0.52);
      vec2 deltaPos = vec2(0.58, 0.36);
      float coreVortex = atan(uv.y - corePos.y, uv.x - corePos.x);
      float deltaVortex = atan(uv.y - deltaPos.y, uv.x - deltaPos.x);

      float phaseB = rB * freqA * 6.2831853;
      phaseB += 1.8 * coreVortex - 1.8 * deltaVortex;
      phaseB += 0.4 * cos(8.0 * dRot.x - 10.0 * dRot.y);

      // Smooth phase-space interpolation
      float blendedPhase = mix(phaseA, phaseB, smoothstep(0.0, 1.0, scramble));
      
      // Ridge crest profile (cosine wave with crest sharpening)
      float ridge = 0.5 + 0.5 * cos(blendedPhase);
      ridge = pow(ridge, 1.35);

      // Micro-pores along ridge crests
      float poreGrid = sin(uv.x * 120.0) * sin(uv.y * 120.0);
      float pore = smoothstep(0.85, 0.98, poreGrid) * ridge * 0.35;

      // Anatomical rim taper so ridges fade naturally near finger pad perimeter
      vec2 uvPad = (uv - vec2(0.5, 0.48)) * vec2(1.70, 1.25);
      float padDist = length(uvPad);
      float rimTaper = 1.0 - smoothstep(0.36, 0.48, padDist);

      return clamp((ridge - pore) * rimTaper, 0.0, 1.0);
    }

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);

      // Calculate physical 3D ridge displacement
      float ridgeHeight = getRidgeField(uv, uScrambleProgress);
      vRidgeHeight = ridgeHeight;

      // Displace vertices outward along normal
      vec3 displacedPos = position + normal * (ridgeHeight * uDisplacementScale);

      vec4 worldPos = modelMatrix * vec4(displacedPos, 1.0);
      vWorldPosition = worldPos.xyz;

      vec4 mvPosition = viewMatrix * worldPos;
      vViewPosition = -mvPosition.xyz;

      gl_Position = projectionMatrix * mvPosition;
    }
  `,

  fragmentShader: `
    uniform float uTime;
    uniform float uScrambleProgress;
    uniform float uScanProgress;
    uniform vec3 uScanColor;
    uniform vec3 uBaseSkinColor;
    uniform vec3 uRidgeColor;
    uniform vec3 uValleyColor;
    uniform vec3 uRimColor;
    uniform float uRimIntensity;
    uniform float uRoughness;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    varying vec3 vViewPosition;
    varying float vRidgeHeight;

    void main() {
      // Anatomical distal phalanx boundary alpha mask (curved fingertip silhouette)
      vec2 uvCentered = (vUv - vec2(0.5, 0.48)) * vec2(1.72, 1.28 + (vUv.y - 0.48) * 0.18);
      float padRadius = length(uvCentered);
      float edgeAlpha = 1.0 - smoothstep(0.40, 0.495, padRadius);
      if (edgeAlpha <= 0.01) discard;

      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);

      // Key studio light (Warm front-top light)
      vec3 lightDir1 = normalize(vec3(0.5, 0.8, 0.7));
      float diff1 = max(dot(normal, lightDir1), 0.0);

      // Subtle subcutaneous wrap lighting (simulating translucent human epidermal tissue)
      float wrap = 0.35;
      float sss = max(0.0, (dot(normal, lightDir1) + wrap) / (1.0 + wrap));
      vec3 sssColor = vec3(0.85, 0.32, 0.22) * 0.45; // Sub-dermal hemoglobin glow

      // Rim light (catching the micro-ridges at grazing angles)
      float rim = 1.0 - max(dot(viewDir, normal), 0.0);
      float rimSharp = pow(rim, 3.2);

      // Specular sheen (Fresnel moisture on epidermal stratum corneum)
      vec3 halfVec = normalize(lightDir1 + viewDir);
      float spec = pow(max(dot(normal, halfVec), 0.0), 32.0) * (1.0 - uRoughness);

      // Multi-layer skin albedo based on ridge height
      // Valleys are deeper and richer; crests are brighter and catch specular light
      vec3 skinColor = mix(uValleyColor, uRidgeColor, vRidgeHeight);
      skinColor = mix(skinColor, uBaseSkinColor, 0.3);

      // Composite epidermal shading
      vec3 finalColor = skinColor * (diff1 * 0.75 + 0.25) + sssColor * sss;
      finalColor += vec3(1.0, 0.95, 0.9) * spec * 0.5;

      // Dynamic Cyber Rim Glow
      vec3 dynamicRim = mix(vec3(0.1, 0.4, 0.9), uRimColor, uScrambleProgress);
      finalColor += dynamicRim * rimSharp * uRimIntensity;

      // Biometric Scanning Laser Beam Overlay
      if (uScanProgress >= 0.0) {
        float scanDist = abs(vUv.y - uScanProgress);
        if (scanDist < 0.04) {
          float scanIntensity = 1.0 - smoothstep(0.0, 0.04, scanDist);
          finalColor += uScanColor * scanIntensity * 1.8;
        }
      }

      // Minutiae candidate markers embedded in texture with tactical reticle rings
      // Only illuminate during threat scan (Chapter 2) and morph during scramble (Chapter 3)
      float minutiaeIntensity = 0.0;
      if (uScanProgress >= 0.0) {
        minutiaeIntensity = smoothstep(-0.05, 0.15, uScanProgress);
      } else if (uScrambleProgress > 0.0) {
        minutiaeIntensity = 1.0;
      }

      vec2 m1 = vec2(0.48, 0.42);
      vec2 m2 = vec2(0.54, 0.58);
      vec2 m3 = vec2(0.38, 0.34);
      vec2 m4 = vec2(0.62, 0.38);

      float d1 = length(vUv - m1);
      float d2 = length(vUv - m2);
      float d3 = length(vUv - m3);
      float d4 = length(vUv - m4);

      float minDist = min(min(d1, d2), min(d3, d4));
      float ringRadius = 0.022;
      float ringWidth = 0.003;
      float ring = smoothstep(ringWidth, 0.0, abs(minDist - ringRadius));
      float centerDot = smoothstep(0.006, 0.002, minDist);

      if (minutiaeIntensity > 0.0 && minDist < 0.030) {
        vec3 markerCol = mix(vec3(1.0, 0.22, 0.18), vec3(0.0, 0.95, 0.65), uScrambleProgress);
        float reticlePattern = ring * 0.9 + centerDot * 1.0;
        finalColor = mix(finalColor, markerCol, reticlePattern * (1.0 - uScrambleProgress * 0.65) * minutiaeIntensity);
      }

      gl_FragColor = vec4(finalColor, edgeAlpha);
    }
  `,
};
