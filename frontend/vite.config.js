import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) => {
  const backend = fileURLToPath(new URL('../backend', import.meta.url));
  const { PORT } = loadEnv(mode, backend, 'PORT');
  return {
    plugins: [react()],
    server: { proxy: { '/api': 'http://localhost:' + (process.env.PORT || PORT || 4000) } },
  };
});
