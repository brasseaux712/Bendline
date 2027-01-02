import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bendline — Journeyman Plumber Prep",
    short_name: "Bendline",
    description:
      "Offline-capable PWA for journeyman plumber licensing exam prep in Texas, California, Colorado, and Washington (PL01, amendment coverage in progress), with adaptive code drills and an isometric pipe-drawing lab.",
    start_url: "/",
    display: "standalone",
    background_color: "rgb(18, 16, 14)",
    theme_color: "rgb(18, 16, 14)",
    icons: [
      {
        src: "/icons/bendline-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/bendline-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/bendline-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/bendline-icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
