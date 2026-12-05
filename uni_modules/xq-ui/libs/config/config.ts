/**
 * 组件库全局配置（响应式）。
 * 主题 / 暗黑 / 语言 / 调试开关都在这里。
 */
import { reactive } from 'vue'

export type XqDarkMode = 'auto' | 'light' | 'dark'
export type XqDebugLevel = 'log' | 'warn' | 'error'
export type XqDebugMode = boolean | XqDebugLevel | XqDebugLevel[]
/** 全局组件尺寸：空串表示未配置 */
export type XqSize = '' | 'small' | 'normal' | 'large'

export interface XqConfig {
	/** 版本号 */
	v: string
	version: string
	/** 主题名称列表 */
	type: string[]
	/** 默认主题名称 */
	defaultTheme: string
	/** 默认暗黑模式 */
	defaultDarkMode: XqDarkMode
	/** 默认语言 */
	defaultLocale: string
	/** 是否开启调试模式 */
	debugMode: XqDebugMode
	/** 数字尺寸默认补的单位 */
	unit: 'px' | 'rpx'
	/** 全局组件默认尺寸，由 xq-config-provider 的 size 属性写入 */
	size: XqSize
	/** 全局 z-index 基准，由 xq-config-provider 的 zIndex 属性写入（同步 zIndexBaseRef） */
	zIndexBase: number
}

export const XQ_VERSION = '0.1.1'

export const config = reactive<XqConfig>({
	v: XQ_VERSION,
	version: XQ_VERSION,
	type: ['primary', 'success', 'warning', 'error', 'info'],
	defaultTheme: 'xq',
	defaultDarkMode: 'auto',
	defaultLocale: 'zh-CN',
	debugMode: false,
	unit: 'px',
	size: '',
	zIndexBase: 1000,
})

/** 当前是否开启了某个级别的调试输出 */
export function isDebugMode(debug: XqDebugLevel = 'log'): boolean {
	const mode = config.debugMode
	if (mode === false) {
		return false
	}
	if (mode === true) {
		return true
	}
	if (Array.isArray(mode)) {
		return (mode as string[]).includes(debug)
	}
	return mode === debug
}

/** 合并式更新全局配置，通常由 `app.use(xqUi, { ... })` 调用 */
export function setConfig(options: Partial<XqConfig>): void {
	try {
		Object.keys(options).forEach((key) => {
			if (key in config) {
				;(config as Record<string, unknown>)[key] = options[key as keyof XqConfig]
			}
		})
	} catch (e) {
		if (isDebugMode('error')) {
			console.error('[xq-ui] setConfig failed:', e)
		}
	}
}

/** 调试日志：仅在 debugMode 打开时输出 */
export function debugLog(debug: XqDebugLevel, ...args: unknown[]): void {
	if (!isDebugMode(debug)) {
		return
	}
	const fn = console[debug]
	fn('[xq-ui]', ...args)
}

/** 读取全局默认单位 */
export function getUnit(): string {
	return config.unit
}

export default config
