export const TOKENS = {
  colors: {
    obsidian: "#07080B",
    titanium: "#E2E8F0",
    chrome: "#FFFFFF",
    hairline: "rgba(226, 232, 240, 0.14)",
    hairlineSubtle: "rgba(226, 232, 240, 0.08)",
    glassBg: "rgba(7, 8, 11, 0.72)",
    glassBorder: "rgba(226, 232, 240, 0.12)",
    textMuted: "rgba(226, 232, 240, 0.62)",
  },
  typography: {
    fontFamily: "var(--font-geist-sans), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    displaySize: "clamp(44px, 7vw, 120px)",
    displayWeight: 500,
    displayTracking: "-0.04em",
    sublineSize: "clamp(16px, 1.8vw, 24px)",
    sublineTracking: "-0.01em",
  },
  easings: {
    power3InOut: "power3.inOut",
    power4Out: "power4.out",
    thumbBezier: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  },
  zIndex: {
    canvas: 1,
    journey: 10,
    overlay: 20,
    switcher: 30,
    hud: 40,
    docs: 50,
  },
  timing: {
    switcherDuration: 380, // ms
    modeTweenDuration: 0.7, // s
  },
} as const;
