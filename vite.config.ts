import { defineConfig, type Plugin } from 'vite';

// Build per i portali: `vite build --mode crazygames` o `--mode poki` (vedi scripts/build-portals.mjs).
// Ogni altra mode è il sito normale (GitHub Pages, itch.io), identico a prima.
const SDK: Record<string, string> = {
  crazygames: 'https://sdk.crazygames.com/crazygames-sdk-v3.js',
  poki: 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',
};

/** Mette lo script dell'SDK nel <head>, come chiedono i due portali. */
const portalSdk = (mode: string): Plugin => ({
  name: 'portal-sdk',
  transformIndexHtml: (html) => (SDK[mode] ? html.replace('</title>', `</title>\n    <script src="${SDK[mode]}"></script>`) : html),
});

// base relativo: il sito funziona sia su GitHub Pages (/trenini/) sia in locale e nei portali.
export default defineConfig(({ mode }) => {
  const isPortal = mode in SDK;
  return {
    base: './',
    plugins: [portalSdk(mode)],
    // Nei portali i modelli li copia (alleggeriti, solo quelli usati) scripts/portal-models.ts.
    publicDir: isPortal ? false : 'public',
    build: {
      target: 'es2020',
      assetsInlineLimit: 0,
      outDir: isPortal ? `dist-${mode}` : 'dist',
      chunkSizeWarningLimit: 900,
    },
    test: { include: ['tests/**/*.test.ts'] },
  } as any;
});
