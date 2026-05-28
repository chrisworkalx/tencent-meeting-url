import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ command, mode }) => {
  console.log(command, mode);
  return {
    plugins: [vue()],
    base: mode === "development" ? "/" : "/tencent-doc-guide",
    // base: "/",
    server: {
      host: "0.0.0.0",
      allowedHosts: ["localhost"],
      port: 8080,
      proxy: {
        "/api": {
          // target: 'https://ncep-pre.astrazeneca.cn',
          target: "http://localhost:3001",
          // target: "https://controversial-forests-scoring-begin.trycloudflare.com",
          changeOrigin: true,
          secure: false,
          // rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});
