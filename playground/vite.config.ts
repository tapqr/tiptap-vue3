import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const pkg = (p: string) => fileURLToPath(new URL(`../packages/${p}`, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // 直接引用各包源码，改动即时生效，无需先构建
    alias: [
      { find: /^@mtv-editor\/core\/style\.css$/, replacement: pkg('core/src/styles/index.css') },
      { find: /^@mtv-editor\/core$/, replacement: pkg('core/src/index.ts') },
      { find: /^@mtv-editor\/element-plus$/, replacement: pkg('element-plus/src/index.ts') },
      { find: /^@mtv-editor\/vant$/, replacement: pkg('vant/src/index.ts') },
    ],
    // bun 的隔离式布局会为同一版本生成多个副本，强制只用一份，避免出现多个 Vue / Tiptap 实例
    dedupe: ['vue', '@tiptap/core', '@tiptap/pm', '@tiptap/vue-3'],
  },
  server: { port: 7101 },
})
