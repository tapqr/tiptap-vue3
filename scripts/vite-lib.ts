import { fileURLToPath } from 'node:url'
import { defineConfig, type UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const coreSrc = fileURLToPath(new URL('../packages/core/src', import.meta.url))

/**
 * 库模式打包：只输出 ESM，所有 dependencies / peerDependencies 外置，
 * CSS 合并为 dist/style.css（组件 JS 不自动引入样式，由使用者手动 import）。
 */
export function libConfig(pkg: { dependencies?: Record<string, string>; peerDependencies?: Record<string, string> }): UserConfig {
  const deps = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})]
  const isExternal = (id: string) => deps.some((d) => id === d || id.startsWith(`${d}/`))
  return defineConfig({
    plugins: [vue()],
    resolve: {
      // 适配层样式里 @import 底座样式时，直接取源码并内联，使用者只需引入一个 css
      alias: [{ find: /^@mtv-editor\/core\/style\.css$/, replacement: `${coreSrc}/styles/index.css` }],
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: true,
      lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'style' },
      rolldownOptions: { external: isExternal },
    },
  })
}
