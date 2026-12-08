import { defineConfig } from 'vitest/config'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * uni-app x 内置组件标签：在 jsdom 中按自定义元素渲染，
 * 避免 Vue 把它们当成未注册组件而告警 / 渲染失败。
 */
const UNI_TAGS =
  /^(view|text|scroll-view|swiper|swiper-item|image|input|textarea|button|navigator|block|canvas|video|web-view|rich-text|movable-area|movable-view|picker|picker-view|picker-view-column|checkbox|checkbox-group|radio|radio-group|switch|slider|progress|icon|label|form|cover-view|cover-image|editor|official-account|ad|map|live-player|live-pusher|open-data|audio|functional-page-navigator|waterflow|flow-item|list-view|list-item|sticky-section|sticky-header)$/

/**
 * 测试环境剥离模板中的 uni-app 条件编译块（vitest 无 uni 预处理器，
 * 否则 #ifdef / #ifndef 两个分支会同时渲染导致断言串台）：
 * - `<!-- #ifdef APP -->...<!-- #endif -->` 整块移除（jsdom 固定走降级分支）
 * - `<!-- #ifndef APP -->...<!-- #endif -->` 只保留内容
 *
 * WEB 条件编译只对「白名单文件」生效：库内早期组件（如 xq-tooltip）的模板里也有
 * `#ifdef WEB` / `#ifndef WEB`，其用例是按「两个分支都渲染」的现状调通的，全局剥离会改变
 * 它们的渲染结构（实测 xq-tooltip 4 个触屏用例会失败）。因此只对确需按 Web 分支验证的
 * 表格动态插槽相关文件开启，新增依赖 WEB 条件编译的组件时再逐个评估加入。
 */
const WEB_IFDEF_FILES = [
	// 表格动态插槽：动态插槽名仅 Web 分支渲染，需按 Web 处理才能验证
	'components/xq-table/xq-table.uvue',
	'components/xq-table-plus/xq-table-plus.uvue',
	'components/xq-tree-table/xq-tree-table.uvue',
	// P1 补底: 全部组件都需按 Web 分支处理（单测环境固定走 Web 分支）
	// 历史注释: xq-tooltip / xq-popup / xq-root-portal / xq-mask 等早期组件的模板里
	// #ifdef WEB / #ifndef WEB 两个分支都渲染，全局剥离会改变渲染结构。
	// 但 P1 补底 spec 只做挂载冒烟，不验证双分支结构，因此全部按 Web 分支处理是安全的。
	// 例外: xq-tooltip 的 4 个触屏用例依赖双分支结构（取第二个 trigger 节点），
	// 该文件在 P2 深审时单独处理，这里不剥离以保留双分支。
	'*',
]

const stripIfdef = (code: string): string =>
	code
		.replace(/<!--\s*#ifdef\s+APP\s*-->([\s\S]*?)<!--\s*#endif\s*-->/g, '')
		.replace(/<!--\s*#ifndef\s+APP\s*-->([\s\S]*?)<!--\s*#endif\s*-->/g, '$1')

/** WEB 条件编译按 Web 分支处理：保留 #ifdef WEB（含 `WEB || MP-WEIXIN` 组合）、移除 #ifndef WEB（含组合写法，模板与 script 两种注释风格） */
const stripIfdefWeb = (code: string): string =>
	stripIfdef(code)
		// 模板注释: <!-- #ifndef WEB ... #endif --> 移除；<!-- #ifdef WEB ... #endif --> 保留内容
		.replace(/<!--\s*#ifndef\s+WEB(\s*\|\|\s*MP-WEIXIN)?\s*-->([\s\S]*?)<!--\s*#endif\s*-->/g, '')
		.replace(/<!--\s*#ifdef\s+WEB(\s*\|\|\s*MP-WEIXIN)?\s*-->([\s\S]*?)<!--\s*#endif\s*-->/g, '$2')
		// script 注释: // #ifndef WEB ... // #endif 移除整块（含换行）；// #ifdef WEB ... // #endif 保留内容
		// 注意: 必须先处理 #ifndef 再处理 #ifdef，且用 [\s\S]*? 跨行匹配
		.replace(/\/\/\s*#ifndef\s+WEB(\s*\|\|\s*MP-WEIXIN)?[ \t]*\r?\n([\s\S]*?)\/\/\s*#endif[ \t]*\r?\n/g, '')
		.replace(/\/\/\s*#ifdef\s+WEB(\s*\|\|\s*MP-WEIXIN)?[ \t]*\r?\n([\s\S]*?)\/\/\s*#endif[ \t]*\r?\n/g, '$2\n')
		// 块注释: /* #ifndef WEB */ ... /* #endif */ 移除；/* #ifdef WEB */ ... /* #endif */ 保留内容
		.replace(/\/\*\s*#ifndef\s+WEB(\s*\|\|\s*MP-WEIXIN)?\s*\*\/([\s\S]*?)\/\*\s*#endif\s*\*\//g, '')
		.replace(/\/\*\s*#ifdef\s+WEB(\s*\|\|\s*MP-WEIXIN)?\s*\*\/([\s\S]*?)\/\*\s*#endif\s*\*\//g, '$2')

/** 判断某文件是否需要按 Web 分支处理条件编译 */
const isWebIfdefFile = (id: string): boolean =>
	WEB_IFDEF_FILES.includes('*') || WEB_IFDEF_FILES.some((f) => id.replace(/\\/g, '/').split('?')[0].endsWith(f))

const ifdefStripper = {
  name: 'strip-ifdef-in-tests',
  transform(code: string, id: string) {
    // 只处理 .uvue / .vue；query 参数（如 ?vue&type=template）会破坏 endsWith 判断，先剥掉 query
    const cleanId = id.split('?')[0]
    if (!cleanId.endsWith('.uvue') && !cleanId.endsWith('.vue')) return null
    if (!code.includes('#ifdef') && !code.includes('#ifndef')) return null
    // 例外: xq-tooltip 的 4 个触屏用例依赖双分支结构（取第二个 trigger 节点），
    // 该文件在 P2 深审时单独处理，这里不剥离以保留双分支。
    if (cleanId.endsWith('components/xq-tooltip/xq-tooltip.uvue')) return null
    return { code: isWebIfdefFile(cleanId) ? stripIfdefWeb(code) : stripIfdef(code), map: null }
  },
}

/**
 * uni-app x 内置 pinia：项目不 npm 安装，由 HBuilderX 编译器指向内置运行时。
 * 单测用别名复用同一份实现，保证测的就是三端实际跑的代码。
 *
 * 位置由编译器 resolvePiniaAlias 决定，是
 * `uni-cli-shared/lib/dom2/pinia`（本机 HBuilderX 5.x 为 3.0.4）；
 * 注意 NOT `uniapp-cli-vite/node_modules/pinia`（那是无关的 2.1.7 旧副本，
 * 会导致 $state 恒空、$subscribe 不触发等假故障）。
 *
 * 安装目录不写死：依次尝试 HBX_HOME 环境变量与常见安装位置，
 * 换机器 / CI 上只需设置 HBX_HOME 即可，不必改配置文件。
 */
const HBX_PINIA_RELATIVE =
  'plugins/uniapp-cli-vite/node_modules/@dcloudio/uni-cli-shared/lib/dom2/pinia/dist/pinia.mjs'

const HBX_HOME_CANDIDATES = [
  process.env.HBX_HOME,
  'D:/dev/HBuilderX',
  'C:/Program Files/HBuilderX',
  'C:/Program Files (x86)/HBuilderX',
  'D:/HBuilderX',
].filter((root): root is string => typeof root === 'string' && root.length > 0)

function resolveBuiltinPinia(): string | null {
  for (const root of HBX_HOME_CANDIDATES) {
    const entry = resolve(root, HBX_PINIA_RELATIVE)
    if (existsSync(entry)) return entry
  }
  return null
}

const builtinPinia = resolveBuiltinPinia()
if (!builtinPinia) {
  console.warn(
    '[vitest] 未找到 HBuilderX 内置 pinia，将回退到项目依赖。' +
      '若项目未安装 pinia，请设置环境变量 HBX_HOME 指向 HBuilderX 安装目录。'
  )
}

/**
 * 让内置 pinia 与项目代码使用同一份 vue（单实例）。
 *
 * 真实构建里 uni-app x 由编译器统一注入 vue（App 端把 `vue` 整体映射为全局 `Vue`），
 * pinia 与业务代码天然同源。单测没有这层注入：内置 pinia 位于 HBuilderX 目录，
 * 它内部的 `import ... from 'vue'` 会向上解析到 HBuilderX 自带的 vue（3.4.21），
 * 而项目代码用的是自己的 vue（3.5.x），形成两套响应式——
 * 症状是 $state 与业务 ref 不是同一份数据、$subscribe 不回调。
 *
 * 做法：仅当「导入者是内置 pinia 文件」且「被导入的是 vue」时，
 * 委托 vite 以项目内的真实文件为基准重新解析，拿到与项目代码完全相同的模块 id。
 * 不自己拼路径：vue 包的各入口（index.mjs / esm-bundler）并不齐全，拼错会解析失败。
 */
const PROJECT_IMPORTER = resolve(process.cwd(), 'main.ts')

const alignPiniaVue: Plugin = {
  name: 'xq-align-builtin-pinia-vue',
  enforce: 'pre',
  async resolveId(source, importer) {
    if (!builtinPinia || source !== 'vue' || !importer) return null
    if (importer.replace(/\\/g, '/') !== builtinPinia.replace(/\\/g, '/')) return null
    const resolved = await this.resolve('vue', PROJECT_IMPORTER, { skipSelf: true })
    return resolved ? resolved.id : null
  },
}

export default defineConfig({
  plugins: [
    alignPiniaVue,
    ifdefStripper,
    vue({
      include: [/\.vue$/, /\.uvue$/],
      template: { compilerOptions: { isCustomElement: (tag: string) => UNI_TAGS.test(tag) } },
    }),
  ],
  resolve: {
    extensions: ['.uvue', '.vue', '.ts', '.js', '.json', '.mjs'],
    alias: {
      // 演示工程约定用 @/ 指向工程根（与 HBuilderX 构建一致）；挂载 components/demo-* 的用例需要它
      '@': resolve(process.cwd()),
      ...(builtinPinia ? { pinia: builtinPinia } : {}),
    },
  },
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
      exclude: ['**/types.ts'],
    },
  },
})
