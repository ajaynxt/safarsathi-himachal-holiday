import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// In development, pages are rendered on request with the same code as the production build.
const pages = (): Plugin => ({
  name: 'safar-pages', apply: 'serve',
  configureServer(server) {
    return () => server.middlewares.use(async (req, res, next) => {
      try {
        const { render } = await server.ssrLoadModule('/src/server.tsx');
        const path = (req.originalUrl || '/').split('?')[0];
        const html = render(path, { head: '<script type="module" src="/@vite/client"></script><script type="module" src="/src/client.tsx"></script>', images: {} }) ?? render('/404.html', { head: '', images: {} });
        res.setHeader('Content-Type', 'text/html'); res.end(await server.transformIndexHtml(path, html));
      } catch (e) { next(e); }
    });
  },
});

export default defineConfig(({ isSsrBuild }) => ({
  appType: 'custom',
  plugins: [react(), pages()],
  build: isSsrBuild ? { copyPublicDir: false } : { manifest: true, rollupOptions: { input: 'src/client.tsx' } },
}));
