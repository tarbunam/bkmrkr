import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  build: {
    cssMinify: 'esbuild'
  },
  plugins: [
    viteSingleFile({
      removeViteModuleLoader: true,
    })
  ],
});
