import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    appType: "spa",
    server: {
        host: "localhost",
        port: 5173,
        strictPort: true,
        proxy: {
            "/api": "http://localhost:3000",
            "/uploads": "http://localhost:3000",
            "/admin-assets": "http://localhost:3000",
            "/vendor": "http://localhost:3000"
        }
    }
});