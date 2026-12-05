/**
 * Xq UI X 安装入口。
 *
 * ```ts
 * // main.ts
 * import { xqUi } from '@/uni_modules/xq-ui'
 * import themes from './xq-ui.theme'
 * app.use(xqUi, {
 *   theme: { themes, defaultTheme: 'xq', defaultDarkMode: 'auto', isForce: false },
 *   locale: { defaultLocale: 'zh-CN' },
 *   debugMode: false,
 * })
 * ```
 *
 * 安装只做：写 config、初始化主题、初始化内置文案、挂载 `uni.$xq`。
 * 主题 CSS 变量需要在 App.uvue 的 style 中引入：`@import '@/uni_modules/xq-ui/theme/index.scss';`
 */
import type { App } from 'vue'
import { $xq } from './libs'
import { setConfig, type XqConfig } from './libs/config/config'
import { configProvider, resolveThemeOption } from './libs/util/config-provider'
import { initTheme } from './libs/hooks/useTheme'
import { initLocales } from './libs/hooks/useLocale'
import type { XqOptions, XqLocale, DarkMode, XqTheme } from './types/global'

declare const uni: {
	[key: string]: any
	$xq?: typeof $xq
}

const install = (_app: App, options: XqOptions = {}) => {
	try {
		const patch: Partial<XqConfig> = {}
		if (options.debugMode !== undefined) patch.debugMode = options.debugMode
		if (options.config?.unit) patch.unit = options.config.unit
		setConfig(patch)

		// 主题：支持三种形态（数组 / 对象 / 扁平单主题）
		const { themes, defaultConfig, isForce, globalCss } = resolveThemeOption(options.theme)
		initTheme(themes, defaultConfig, isForce, globalCss)

		// 内置文案：string | XqLocale[] | { locales, defaultLocale, isForce }
		const optLocale = options.locale as unknown
		if (typeof optLocale === 'string') {
			initLocales(undefined, optLocale)
		} else if (Array.isArray(optLocale)) {
			initLocales(optLocale as XqLocale[])
		} else if (optLocale && typeof optLocale === 'object') {
			const lo = optLocale as { locales?: XqLocale[]; defaultLocale?: string; isForce?: boolean }
			initLocales(lo.locales, lo.defaultLocale, lo.isForce)
		} else {
			initLocales()
		}
	} catch (error) {
		console.error('[xq-ui] install error:', error)
	}
	uni.$xq = $xq
	if (_app.config.globalProperties) {
		_app.config.globalProperties.$xq = $xq
	}
}

export const xqUi = { install }

// 全部运行时 API（含 `$xq`、config、http、hooks、utils）统一由 `export *` 带出，不再重复显式导出
export * from './libs'
/**
 * 全部公共类型统一出口（零运行时副作用）。
 * 外部：`import type { XqButtonType, XqTheme, XqOptions, XqUseToast, RequestOptions } from '@/uni_modules/xq-ui'`
 * 完整清单与分类见 `./types/index.ts`。
 */
export type * from './types'