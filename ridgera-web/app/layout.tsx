import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ridgera — Aesthetic Stealth Biometric Privacy",
  description:
    "Camera-adaptive dermal inpainting neutralizing contactless fingerprint extraction without destroying photo aesthetics.",
  keywords: [
    "biometric privacy",
    "fingerprint protection",
    "contactless fingerprint",
    "adversarial defense",
    "stealth biometric",
  ],
  authors: [{ name: "Rishivardhan G" }, { name: "Daiwik Meesala" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <Script
          src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
          strategy="beforeInteractive"
        />
        <Script
          src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"
          strategy="beforeInteractive"
        />
        <Script
          src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}

