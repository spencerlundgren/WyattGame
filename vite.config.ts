import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/WyattGame/' : '/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0, // keep all assets as files (important for Phaser loaders)
  },
  server: {
    port: 3000,
  },
}));
