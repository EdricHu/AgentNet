import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': '/src',
      },
    },
    server: {
      port: 5173,
      cors: true,
      proxy: {
        '^/gateway': {
          target: env.VITE_BASE_URL,
          changeOrigin: true,
          secure: false,
        },
        '^/gtsp-orch-platform': {
          target: env.VITE_LOGIN_URL,
          changeOrigin: true,
          secure: false,
        },
        // 节点知识库 / SSE 问答：/waic/api → https://dev-cioh.iagentnet.cn/waic/api/...
        '^/waic': {
          target: env.VITE_WAIC_PROXY_TARGET,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "@/styles/variables" as *;\n`,
        },
      },
    },
    build: {
      cssMinify: 'esbuild',
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/three/')) return 'three'
            if (id.includes('node_modules/element-plus/')) return 'element-plus'
            if (
              id.includes('node_modules/vue/') ||
              id.includes('node_modules/vue-router/') ||
              id.includes('node_modules/pinia/') ||
              id.includes('node_modules/@vue/')
            )
              return 'vue-vendor'
          },
        },
      },
    },
  }
})
