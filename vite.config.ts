import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves the user's local `resource/` PDF library at `/resource/...` during `npm run dev`
 * without copying hundreds of MB of PDFs into `dist/` for GitHub Pages CI/CD.
 */
function serveLocalResourcePlugin(): Plugin {
  const resourceRoot = path.resolve(process.cwd(), 'resource');
  return {
    name: 'serve-local-resource-pdfs',
    configureServer(server) {
      server.middlewares.use('/resource', (req, res, next) => {
        if (!req.url) return next();
        const decoded = decodeURIComponent(req.url.split('?')[0]);
        const safeRel = path.normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '');
        const fullPath = path.join(resourceRoot, safeRel);
        if (!fullPath.startsWith(resourceRoot) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
          return next();
        }
        if (fullPath.toLowerCase().endsWith('.pdf')) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', 'inline');
        }
        fs.createReadStream(fullPath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serveLocalResourcePlugin()],
  build: {
    chunkSizeWarningLimit: 4500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('src/data/chapters/gk-mp3-intl')) return 'data-gk-mp3';
          if (id.includes('src/data/chapters/gk-george-bd')) return 'data-gk-george-bd';
          if (id.includes('src/data/chapters/gk-bcs-bd-')) return 'data-gk-bcs-bd';
          if (id.includes('src/data/chapters/gk-bcs-intl-')) return 'data-gk-bcs-intl';
          if (id.includes('src/data/chapters/gk-pred-')) return 'data-gk-pred';
          if (id.includes('src/data/chapters/gk-')) return 'data-gk-other';
          if (id.includes('src/data/chapters/english-grammar-')) return 'data-eng-grammar';
          if (id.includes('src/data/chapters/english-lit-')) return 'data-eng-lit';
          if (id.includes('src/data/chapters/english-ws')) return 'data-eng-wordsmart';
          if (id.includes('src/data/chapters/english-idioms-') || id.includes('src/data/chapters/english-prep-')) return 'data-eng-visual';
          if (id.includes('src/data/chapters/english-')) return 'data-eng-other';
          if (id.includes('src/data/chapters/bangla-topic-')) return 'data-bangla-topic';
          if (id.includes('src/data/chapters/bangla-class9-')) return 'data-bangla-class9';
          if (id.includes('src/data/chapters/bangla-')) return 'data-bangla';
          if (id.includes('src/data/chapters/math-bcs-')) return 'data-math-bcs';
          if (id.includes('src/data/chapters/math-iba-')) return 'data-math-iba';
          if (id.includes('src/data/chapters/math-')) return 'data-math';
          if (id.includes('src/data/chapters/cse-bank-')) return 'data-cse-bank';
          if (id.includes('src/data/chapters/cse-')) return 'data-cse';
        },
      },
    },
  },
});
