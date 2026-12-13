import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import { GlobalBackGuard } from "@/components/GlobalBackGuard";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2d624d" },
    { media: "(prefers-color-scheme: dark)", color: "#141c20" },
  ],
};

export const metadata: Metadata = {
  title: "Case Archive — Modular Investigation Studio",
  description: "A supervised case investigation studio across any analytical discipline.",
  applicationName: "Case Archive",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Case Archive",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/icons/favicon-32.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${jetbrainsMono.variable} ${newsreader.variable}`}
    >
      <body>
        <ThemeInitializer />
        {children}
        <GlobalBackGuard />
        <PwaRegistrar />
      </body>
    </html>
  );
}