import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The experience is a single page. `base: './'` keeps every asset path relative,
// so the build works from a sub-folder (GitHub Pages) as well as a domain root.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    // One copy of each, always: two copies of three breaks R3F's instanceof checks.
    dedupe: ['three', 'react', 'react-dom'],
  },
  build: {
    target: 'es2020',
    sourcemap: true,
    // three on its own is ~600 kB minified; the warning is expected, not a problem.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
          gsap: ['gsap', '@gsap/react'],
        },
      },
    },
  },
});
