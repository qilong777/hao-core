import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  return {
    // 不打包public目录
    publicDir: false,
    plugins: [
      dts({
        rollupTypes: true,
        tsconfigPath: './tsconfig.lib.json',
      }),
    ],
    resolve: {
      alias: [
        {
          find: '@',
          replacement: fileURLToPath(new URL('./src', import.meta.url)),
        },
      ],
    },
    build: {
      lib: {
        entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        name: 'hao-gl',
        formats: ['es', 'cjs'],
        fileName: format => `index.${format}.js`,
      },
      rolldownOptions: {
        // 把 three 主包以及子模块（webgpu / tsl / addons）都视为外部依赖，
        // 防止 Three.js 的 WebGPU 子模块被多次内联导致体积膨胀和实例不一致
        external: [/^three(\/.*)?$/],
      },
    },
  };
});
