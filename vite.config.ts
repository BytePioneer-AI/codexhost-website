import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        download: resolve(__dirname, 'download/index.html'),
        contributors: resolve(__dirname, 'contributors/index.html'),
        account: resolve(__dirname, 'account/index.html'),
        enMain: resolve(__dirname, 'en/index.html'),
        enDownload: resolve(__dirname, 'en/download/index.html'),
        enContributors: resolve(__dirname, 'en/contributors/index.html'),
        enAccount: resolve(__dirname, 'en/account/index.html'),
      },
    },
  },
});
