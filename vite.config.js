import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_CONFIG, apiPaths } from '@kala/api-contract';
export default defineConfig(({mode}) => {
  const projectRoot = path.dirname(fileURLToPath(import.meta.url));
  const env = loadEnv(mode, projectRoot, '');
  const target = env.API_PROXY_TARGET || APP_CONFIG.backendOrigin;
  return { plugins:[react(),tailwindcss()], appType:'spa',
    server: { host:'localhost', port:Number(new URL(APP_CONFIG.websiteOrigin).port || 5173), strictPort:true,
      fs:{ allow:[projectRoot,path.dirname(fileURLToPath(import.meta.resolve('@kala/api-contract')))] },
      proxy:{ [apiPaths.public]:target, '/uploads':target, '/admin-assets':target, '/vendor':target, '/admin':target } },
  };
});
