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
        external: ['three'],
      },
    },
  };
});
