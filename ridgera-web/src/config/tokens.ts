export const TOKENS = {
  colors: {
    obsidian: "#06050B",
    surfaceDark: "#0D0B18",
    radiantViolet: "#7C5CFF",
    violetHighlight: "#A78BFA",
    violetDeep: "#4C3BCF",
    cyberTeal: "#19E3D1",
    threatRed: "#FF3355",
    defenseEmerald: "#12E58A",
    textPrimary: "#F2F0FF",
    textMuted: "#9A96B8",
    hairline: "rgba(167, 139, 250, 0.16)",
    hairlineSubtle: "rgba(255, 255, 255, 0.08)",
    glassBg: "rgba(20, 16, 40, 0.45)",
    glassBorder: "rgba(167, 139, 250, 0.16)",
  },
  typography: {
    fontSans: "var(--font-geist-sans), -apple-system, BlinkMacSystemFont, 'Space Grotesk', 'Segoe UI', Roboto, sans-serif",
    fontMono: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    displaySize: "clamp(56px, 7.4vw, 112px)",
    displayTracking: "-0.035em",
    sublineSize: "clamp(16px, 1.6vw, 20px)",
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
    navbar: 40,
    hud: 50,
    docs: 60,
  },
  timing: {
    switcherDuration: 380, // ms
    modeTweenDuration: 0.7, // s
  },
} as const;
