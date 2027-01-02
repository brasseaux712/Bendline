import path from "node:path";
import withSerwistInit from "@serwist/next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  cacheOnNavigation: true,
  reloadOnOnline: false,
  disable: process.env.NODE_ENV === "development",
});

/**
 * Next.js 15 webpack on Windows leaves next-font-manifest empty because the
 * plugin matches `/next-font-loader/index.js?` while module requests use `\`.
 * Repair the manifest before HTML is prerendered so latin faces preload.
 */
function repairWindowsFontManifest(config, { isServer, webpack }) {
  if (isServer) return config;

  config.plugins.push({
    apply(compiler) {
      compiler.hooks.thisCompilation.tap(
        "BendlineWindowsFontManifest",
        (compilation) => {
          compilation.hooks.processAssets.tap(
            {
              name: "BendlineWindowsFontManifest",
              stage: webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE,
            },
            () => {
              const jsonAsset = compilation.getAsset(
                "server/next-font-manifest.json"
              );
              if (!jsonAsset) return;

              const current = JSON.parse(jsonAsset.source.source().toString());
              if (current.app && Object.keys(current.app).length > 0) return;

              const preloadFonts = Object.keys(compilation.assets)
                .filter((name) =>
                  /static[\\/]media[\\/].+\.p\.woff2$/.test(name)
                )
                .map((name) => name.replace(/\\/g, "/"))
                .sort();
              if (preloadFonts.length === 0) return;

              const layoutKey = path.join(process.cwd(), "src", "app", "layout");
              const manifest = {
                pages: current.pages ?? {},
                app: { [layoutKey]: preloadFonts },
                appUsingSizeAdjust: true,
                pagesUsingSizeAdjust: Boolean(current.pagesUsingSizeAdjust),
              };
              const json = JSON.stringify(manifest);
              compilation.updateAsset(
                "server/next-font-manifest.json",
                new webpack.sources.RawSource(json)
              );
              compilation.updateAsset(
                "server/next-font-manifest.js",
                new webpack.sources.RawSource(
                  `self.__NEXT_FONT_MANIFEST=${JSON.stringify(json)};`
                )
              );
            }
          );
        }
      );
    },
  });

  return config;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: [
    "192.168.86.215",
    "192.168.0.106",
    "localhost",
    "127.0.0.1",
  ],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  webpack: repairWindowsFontManifest,
};

export default withBundleAnalyzer(withSerwist(nextConfig));
