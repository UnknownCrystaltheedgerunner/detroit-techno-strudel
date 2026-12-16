import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const basePath = (process.env.VITE_BASE_PATH || '/').replace(/\/?$/, '/');

function rewriteSampleMapsForBasePath() {
  return {
    name: 'rewrite-sample-maps-base',
    closeBundle() {
      if (basePath === '/') return;
      const sampleMaps = [
        path.resolve('dist/samples/techno-kit/strudel.json'),
        path.resolve('dist/samples/berlin-rave-pack/strudel.json'),
      ];
      for (const filePath of sampleMaps) {
        if (!fs.existsSync(filePath)) continue;
        const json = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
        if (typeof json._base === 'string' && json._base.startsWith('/samples/')) {
          json._base = `${basePath}${json._base.slice(1)}`;
          fs.writeFileSync(filePath, `${JSON.stringify(json, null, 2)}\n`, 'utf8');
        }
      }
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [react(), rewriteSampleMapsForBasePath()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    passWithNoTests: true,
  },
});
