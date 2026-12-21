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
});
