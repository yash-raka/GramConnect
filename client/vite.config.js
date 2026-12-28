/**
 * ============================================================================
 * FILE: client/vite.config.js
 * PURPOSE: Configures Vite bundler and dev server for the React.js frontend.
 *          Includes Tailwind CSS plugin and proxy/API support.
 * ============================================================================
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  // Enable React JSX transform and Tailwind CSS v4 Vite integration
  plugins: [react(), tailwindcss()],
  resolve: {
    extensions: ['.js', '.jsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'build',
  },
  server: {
    port: 3000,
    open: true,
  },
});
