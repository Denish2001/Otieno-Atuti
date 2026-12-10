import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    ViteImageOptimizer({
      // Lossy quality — 80 is a good balance for photographic content.
      // For logos/icons you may want higher (90+) or PNG-only optimization.
      png: { quality: 80 },
      jpeg: { quality: 80 },
      jpg: { quality: 80 },
      webp: { quality: 80 },
      avif: { quality: 80 },

      // Log how much each image was compressed — useful for auditing
      logStats: true,

      // Skip files that are already optimized or are brand-critical
      // (e.g. logos where pixel-perfect edges matter)
      exclude: ['logo.png', 'logo2.png'],

      // Don't convert animated GIFs (can break animations)
      // includePublic: true,   // also optimize /public assets (uncomment if you want)
      // includeAssets: true,   // also optimize assets imported in code
    }),
  ],

  // ============================================================
  // DEV SERVER
  // ============================================================
  server: {
    port: 5173,
    strictPort: false, // auto-increment if 5173 is taken
    open: false,
    // host: true,      // uncomment to expose on LAN for phone testing
  },

  // ============================================================
  // BUILD
  // ============================================================
  build: {
    // Modern browsers only — smaller output, no legacy polyfills.
    // If you need to support older Safari/iOS, use 'es2018' or 'es2017'.
    target: 'es2020',

    // Split CSS per-chunk (better caching + smaller initial CSS)
    cssCodeSplit: true,

    // No source maps in prod (set true only for debug builds)
    sourcemap: false,

    // Warn if a chunk exceeds 500 KB — helps catch bundle bloat
    chunkSizeWarningLimit: 500,

    // Emit manifest.json (useful for SSR / prerender / asset preload)
    manifest: true,

    // Inline small assets (favicons, tiny icons) into CSS/JS
    assetsInlineLimit: 4096, // 4 KB

    // Use esbuild for minification (faster, good enough for prod)
    minify: 'esbuild',

    // CSS minification
    cssMinify: true,

    // Strip console.* and debugger in production
    esbuild: {
      drop: ['console', 'debugger'],
    },

    rollupOptions: {
      // ============================================================
      // CHUNK SPLITTING
      // ============================================================
      output: {
        // Deterministic hashed filenames for long-term caching.
        // Vite already does this by default — explicit here for clarity.
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',

        // Split heavy vendors into their own cacheable chunks.
        // React rarely changes → long cache TTL on these chunks.
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
        },
      },

      // Suppress the benign "use client" warning from React 19+
      // (it's a directive meant for RSC frameworks, harmless in Vite SPA)
      onwarn(warning, warn) {
        if (
          warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
          warning.message.includes('"use client"')
        ) {
          return;
        }
        // Also suppress the noisy "use client" from react-dom internals
        if (warning.code === 'SOURCEMAP_ERROR') {
          return;
        }
        warn(warning);
      },
    },
  },

  // ============================================================
  // PREVIEW SERVER (for `vite preview` — testing prod build locally)
  // ============================================================
  preview: {
    port: 4173,
    strictPort: false,
  },
});