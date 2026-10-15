import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const THREE_RESTRICTION = {
  paths: [
    {
      name: "three",
      message: "Hard Boundary Rule 1: 'three' may only be imported under src/experience/canvas/**"
    },
    {
      name: "@react-three/fiber",
      message: "Hard Boundary Rule 1: '@react-three/fiber' may only be imported under src/experience/canvas/**"
    },
    {
      name: "@react-three/drei",
      message: "Hard Boundary Rule 1: '@react-three/drei' may only be imported under src/experience/canvas/**"
    },
    {
      name: "postprocessing",
      message: "Hard Boundary Rule 1: 'postprocessing' may only be imported under src/experience/canvas/**"
    }
  ],
  patterns: [
    {
      group: ["three", "three/*", "@react-three/*"],
      message: "Hard Boundary Rule 1: Three.js and R3F are only allowed in src/experience/canvas/**"
    }
  ]
};

const GSAP_RESTRICTION = {
  paths: [
    {
      name: "gsap",
      message: "Hard Boundary Rule 2: 'gsap' may only be imported in experience/scroll, experience/overlay, or state/userWeights.ts"
    },
    {
      name: "@gsap/react",
      message: "Hard Boundary Rule 2: '@gsap/react' may only be imported in experience/scroll, experience/overlay, or state/userWeights.ts"
    },
    {
      name: "lenis",
      message: "Hard Boundary Rule 2: 'lenis' may only be imported in experience/scroll, experience/overlay, or state/userWeights.ts"
    }
  ],
  patterns: [
    {
      group: ["gsap", "gsap/*", "lenis", "lenis/*"],
      message: "Hard Boundary Rule 2: GSAP and Lenis are restricted outside authorized modules."
    }
  ]
};

const COMBINED_RESTRICTION = {
  paths: [
    ...THREE_RESTRICTION.paths,
    ...GSAP_RESTRICTION.paths
  ],
  patterns: [
    ...THREE_RESTRICTION.patterns,
    ...GSAP_RESTRICTION.patterns
  ]
};

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "node_modules/**"
    ],
  },
  // 1. app/** is server-only: forbid both Three.js and GSAP/Lenis
  {
    files: ["app/**/*.{ts,tsx,js,jsx}", "app/*.{ts,tsx,js,jsx}"],
    rules: {
      "no-restricted-imports": ["error", COMBINED_RESTRICTION],
      "@typescript-eslint/no-restricted-imports": ["error", COMBINED_RESTRICTION]
    }
  },
  // 2. Non-3D / non-scroll modules (content, config, docs, shell components): forbid both
  {
    files: [
      "src/content/**/*.{ts,tsx}",
      "src/config/**/*.{ts,tsx}",
      "src/docs/**/*.{ts,tsx}",
      "src/experience/Experience.tsx",
      "src/experience/CanvasHost.tsx"
    ],
    rules: {
      "no-restricted-imports": ["error", COMBINED_RESTRICTION],
      "@typescript-eslint/no-restricted-imports": ["error", COMBINED_RESTRICTION]
    }
  },
  // 3. Scroll, overlay, and state modules: forbid Three.js (GSAP/Lenis allowed)
  {
    files: [
      "src/experience/scroll/**/*.{ts,tsx}",
      "src/experience/overlay/**/*.{ts,tsx}",
      "src/experience/state/**/*.{ts,tsx}"
    ],
    rules: {
      "no-restricted-imports": ["error", THREE_RESTRICTION],
      "@typescript-eslint/no-restricted-imports": ["error", THREE_RESTRICTION]
    }
  },
  // 4. Canvas modules: forbid GSAP/Lenis (Three.js allowed) & disable React DOM hook mutation warnings for WebGL
  {
    files: ["src/experience/canvas/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", GSAP_RESTRICTION],
      "@typescript-eslint/no-restricted-imports": ["error", GSAP_RESTRICTION],
      "react-hooks/immutability": "off"
    }
  }
];

export default eslintConfig;
