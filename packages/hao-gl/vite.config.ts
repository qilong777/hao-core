import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vite';
import viteConfigLib from './vite.config.lib';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  return mergeConfig(viteConfigLib({ command, mode }), {
    // 库配置里 publicDir: false，合并后需显式恢复，否则 dev 下 /textures 等 public 资源 404
    publicDir: 'public',
    plugins: [vue(), vueJsx()],
    resolve: {
      alias: {
        stage: fileURLToPath(new URL('./stage', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@hao/gl': fileURLToPath(new URL('./src/index', import.meta.url)),
      },
    },
    server: {
      port: 8080,
    },
    envDir: './env',
  });
});
