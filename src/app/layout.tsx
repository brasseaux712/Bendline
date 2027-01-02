import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { MotionConfig } from "motion/react";
import { GlobalModalProvider } from "@/components/modals/global-modal-provider";
import { AuthSessionProvider } from "@/components/providers/auth-session-provider";
import { RoutePrefetcher } from "@/components/shell/route-prefetcher";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-serif",
  display: "swap",
  preload: false,
  adjustFontFallback: true,
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "Bendline — Journeyman Plumber Licensing Prep",
  description:
    "Offline-capable PWA for journeyman plumber licensing exam prep in Texas, California, Colorado, and Washington (PL01, amendment coverage in progress), with jurisdiction-specific code drills and an isometric pipe-drawing lab.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Bendline",
  },
  icons: {
    icon: [{ url: "/icons/bendline-icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/bendline-icon.svg" }],
  },
};

export const viewport: Viewport = {
  themeColor: "rgb(18, 16, 14)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${sourceSans.variable} ${sourceSerif.variable} ${plexMono.variable} dark`}
    >
      <body className="bg-bg font-sans text-ink antialiased">
        <MotionConfig reducedMotion="user">
          <AuthSessionProvider>
            <GlobalModalProvider>
              <RoutePrefetcher />
              {children}
            </GlobalModalProvider>
          </AuthSessionProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
