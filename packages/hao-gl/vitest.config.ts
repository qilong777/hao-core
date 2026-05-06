import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default defineConfig(configEnv =>
  mergeConfig(
    viteConfig(configEnv),
    defineConfig({
      test: {
        environment: 'jsdom',
        exclude: [...configDefaults.exclude],
        include: ['./{src,tests}/**/*.{spec,test}.{j,t}s?(x)'],
        root: fileURLToPath(new URL('./', import.meta.url)),
        coverage: {
          provider: 'istanbul', // or 'v8'
          reporter: ['text', 'json', 'html'],
          reportsDirectory: 'test-bin/vitest/coverage',
        },
      },
    }),
  ),
);
