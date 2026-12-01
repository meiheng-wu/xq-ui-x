import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

/**
 * uni-app x 内置组件标签：在 jsdom 中按自定义元素渲染，
 * 避免 Vue 把它们当成未注册组件而告警 / 渲染失败。
 */
const UNI_TAGS =
  /^(view|text|scroll-view|swiper|swiper-item|image|input|textarea|button|navigator|block|canvas|video|web-view|rich-text|movable-area|movable-view|picker|picker-view|picker-view-column|checkbox|checkbox-group|radio|radio-group|switch|slider|progress|icon|label|form|cover-view|cover-image|editor|official-account|ad|map|live-player|live-pusher|open-data|audio|functional-page-navigator)$/

export default defineConfig({
  plugins: [
    vue({
      include: [/\.vue$/, /\.uvue$/],
      template: { compilerOptions: { isCustomElement: (tag: string) => UNI_TAGS.test(tag) } },
    }),
  ],
  resolve: { extensions: ['.uvue', '.vue', '.ts', '.js', '.json', '.mjs'] },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.spec.ts'],
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json-summary'],
      include: ['uni_modules/xq-ui/components/**/*.uvue', 'uni_modules/xq-ui/libs/**/*.ts'],
      exclude: ['**/types.ts', '**/xq-table copy/**', '**/xq-table-plus copy/**'],
    },
  },
})
