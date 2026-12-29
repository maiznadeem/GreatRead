import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

// The app's routes, besides "/", each get their own copy of index.html, and every other address gets 404.html
// (wrangler.toml: not_found_handling = "404-page"), so a mistyped address answers 404, not a 200 that Google
// reports as a soft 404. Add a route here when App.jsx gets one.
const ROUTES = ["notes"];
const routePages = {
    name: "route-pages",
    apply: "build",
    closeBundle() {
        const dist = resolve("dist");
        for (const name of [...ROUTES, "404"]) {
            copyFileSync(resolve(dist, "index.html"), resolve(dist, `${name}.html`));
        }
    },
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, ".", "");
    const apiTarget = env.VITE_API_PROXY_TARGET || "https://api.greatread.himaiz.com";

    return {
        plugins: [react(), routePages],
        server: {
            proxy: {
                "/get": { target: apiTarget, changeOrigin: true },
                "/purchase": { target: apiTarget, changeOrigin: true },
            },
        },
    };
});
