import type { Metadata } from "next";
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
    "Mathematical AM-FM complex phase-field friction ridge defense neutralizing contactless fingerprint extraction while preserving epidermal pore continuity, albedo, and specular sheen.",
  keywords: [
    "biometric privacy",
    "fingerprint protection",
    "contactless fingerprint",
    "adversarial defense",
    "phase field",
    "WebGL",
    "stealth biometric",
  ],
  authors: [{ name: "Ridgera Research Team" }],
  openGraph: {
    title: "Ridgera — Aesthetic Stealth Biometric Privacy",
    description:
      "Mathematical AM-FM complex phase-field friction ridge defense with zero boundary displacement guarantee.",
    url: "https://ridgera.dev",
    siteName: "Ridgera",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ridgera — Aesthetic Stealth Biometric Privacy",
    description:
      "Mathematical AM-FM complex phase-field friction ridge defense with zero boundary displacement guarantee.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
