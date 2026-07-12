import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useMocks = env.USE_MOCKS !== 'false';

  const proxy: Record<string, string | ProxyOptions> = {};
  if (!useMocks) {
    // While USE_MOCKS is on there's no backend at API_BASE to proxy to — leave
    // /api/* alone so it reaches this app's own +server.ts mock routes instead
    // of erroring with ECONNREFUSED against a server that doesn't exist yet.
    proxy['/api'] = {
      target: env.API_BASE || 'http://localhost:8000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    };
  }

  return {
    plugins: [sveltekit()],
    server: { proxy }
  };
});
