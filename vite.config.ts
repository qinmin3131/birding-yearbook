import { defineConfig } from 'vite';
import legacy from '@vitejs/plugin-legacy';
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    { name: 'platform-entry', transformIndexHtml: (html: string) => html.replace('/src/entries/web.tsx', `/src/entries/${mode === 'xiaohongshu' ? 'xiaohongshu' : 'web'}.tsx`) },
    ...(mode === 'xiaohongshu' ? [legacy({ targets: ['Chrome >= 61'], renderModernChunks: false, polyfills: false })] : []),
  ],
  build: { outDir: `dist/${mode}`, target: mode === 'xiaohongshu' ? ['es2017', 'chrome61'] : 'es2020' },
}));
