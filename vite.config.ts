import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import venueDataPlugin from './scripts/venue-data-plugin.mjs';

export default defineConfig(({ mode }) => ({
  build: {
    rollupOptions: mode === 'snapshot'
      ? { input: 'index.html', output: { codeSplitting: false } }
      : { input: ['index.html', 'Gather_Atomix_Restaurant_Twins.html'] },
  },
  plugins: [venueDataPlugin(), react(), tailwindcss()],
}));
