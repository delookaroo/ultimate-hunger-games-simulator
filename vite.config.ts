import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies only unbundled src/assets files referenced via root-relative
      // "/src/assets/..." URLs into dist/src/assets so production builds
      // never duplicate hundreds of already-bundled ES-imported images.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (!fs.existsSync(distDir) || !fs.existsSync(srcAssets)) {
            return;
          }
          const referencedRelPaths = new Set<string>();
          const scanForRawRefs = (dir: string) => {
            for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                if (full !== distAssets) scanForRawRefs(full);
              } else if (/\.(html|js|css|json)$/i.test(entry.name)) {
                const text = fs.readFileSync(full, 'utf8');
                const matches = text.match(/\/?src\/assets\/[^"'`\s)?#]+/g);
                if (matches) {
                  for (const m of matches) {
                    const rel = m.replace(/^\/?src\/assets\//, '');
                    if (rel) referencedRelPaths.add(rel);
                  }
                }
              }
            }
          };
          scanForRawRefs(distDir);
          for (const rel of referencedRelPaths) {
            const from = path.join(srcAssets, rel);
            const to = path.join(distAssets, rel);
            if (fs.existsSync(from) && fs.statSync(from).isFile()) {
              fs.mkdirSync(path.dirname(to), {recursive: true});
              fs.copyFileSync(from, to);
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
