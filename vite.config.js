import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  //gateway / servicio principal (por defecto el 8080 de siempre)
  const api = env.VITE_API_URL || 'http://localhost:8080';
  
  const proxy = {};
  if (env.VITE_USUARIOS_URL) {
    proxy['/api/v1/usuarios'] = env.VITE_USUARIOS_URL;
    proxy['/api/v1/comentarios'] = env.VITE_USUARIOS_URL;
  }
  proxy['/api'] = api;
  proxy['/uploads/blogs'] = 'http://localhost:8084';
  proxy['/uploads'] = 'http://localhost:8081';

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] })
    ],
    //test
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/setupTests.js',
    },
    server: {
      proxy,
      watch: {
        usePolling: true,
        ignored: ["**/node_modules/**", "**/.git/**", "**/server/**"]
      }
    }
  };
})