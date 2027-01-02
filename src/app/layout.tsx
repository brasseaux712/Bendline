import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionConfig } from "motion/react";
import { GlobalModalProvider } from "@/components/modals/global-modal-provider";
import { AppStateProvider } from "@/components/providers/app-state-provider";
import { RoutePrefetcher } from "@/components/shell/route-prefetcher";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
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
};

export const viewport: Viewport = {
  themeColor: "rgb(9, 9, 11)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={`${geist.variable} ${geistMono.variable} dark`}>
      <body className="bg-bg font-sans text-ink tabular-nums antialiased">
        <MotionConfig reducedMotion="user">
          <AppStateProvider>
            <GlobalModalProvider>
              <RoutePrefetcher />
              {children}
            </GlobalModalProvider>
          </AppStateProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
