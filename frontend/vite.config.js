import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The API only accepts requests from http://localhost:5173 (CLIENT_URL in backend/.env).
    // If the port is busy, fail loudly instead of silently moving to 5174 and breaking CORS.
    strictPort: true,
  },
});
