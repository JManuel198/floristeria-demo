import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://floristeria-demo.vercel.app',
  output: 'static',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // El código va dentro del HTML: con internet lento la web responde antes. Lo demás sigue la regla normal
    build: { assetsInlineLimit: (archivo) => (archivo.endsWith('.js') ? true : undefined) },
  },
});
