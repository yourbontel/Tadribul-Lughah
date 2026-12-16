import fs from 'fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const CLEAN_HTML_ROUTES = new Set([
  'login',
  'pelajar',
  'superadmin',
  'edit-jadwal',
  'materi',
  'latihan',
  'ujian',
  'mutolaah',
  'tadribat',
]);

function cleanUrlRewritePlugin(): Plugin {
  const rewriteMiddleware = (req: any, _res: any, next: any) => {
    if (req.url) {
      const [pathname, search = ''] = req.url.split('?');
      const slug = pathname.replace(/^\/+|\/+$/g, '');
      if (CLEAN_HTML_ROUTES.has(slug) && fs.existsSync(path.resolve(__dirname, `${slug}.html`))) {
        req.url = `/${slug}.html${search ? `?${search}` : ''}`;
      }
    }
    next();
  };
  return {
    name: 'clean-html-url-rewrite',
    configureServer(server) {
      server.middlewares.use(rewriteMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteMiddleware);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [cleanUrlRewritePlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          login: path.resolve(__dirname, 'login.html'),
          pelajar: path.resolve(__dirname, 'pelajar.html'),
          superadmin: path.resolve(__dirname, 'superadmin.html'),
          editJadwal: path.resolve(__dirname, 'edit-jadwal.html'),
          materi: path.resolve(__dirname, 'materi.html'),
          latihan: path.resolve(__dirname, 'latihan.html'),
          ujian: path.resolve(__dirname, 'ujian.html'),
          mutolaah: path.resolve(__dirname, 'mutolaah.html'),
          tadribat: path.resolve(__dirname, 'tadribat.html'),
        },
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
