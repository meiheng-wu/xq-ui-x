/**
 * 主题管理 composable。
 *
 * ```ts
 * const { currentTheme, themes, isDark, darkMode, setTheme, setDarkMode, toggleDarkMode, cssVars, cssText, rootClass } = useTheme()
 * ```
 */
import { computed } from 'vue'
import type { DarkMode, XqTheme } from '../../types/global'
import configProvider, { type DefaultThemeConfig, type GlobalCssOption } from '../util/config-provider'
import { defaultThemes } from '../config/theme-tokens'

const themesRef = configProvider.themesRef
const currentTheme = configProvider.currentThemeRef
const darkModeRef = configProvider.darkModeRef
const isDarkRef = configProvider.isDarkRef

/** 切换主题并持久化 */
function setTheme(themeName: string) {
	configProvider.setTheme(themeName)
}

/** 当前主题 */
function getCurrentTheme(): XqTheme | null {
	return currentTheme.value || configProvider.getCurrentTheme()
}

/** 所有可用主题 */
function getAvailableThemes(): XqTheme[] {
	return configProvider.getThemes()
}

/**
 * 初始化主题系统
 * @param themes 主题列表，不传则用内置主题
 * @param defaultConfig 默认主题配置
 * @param isForce 是否强制使用默认值
 * @param globalCss 顶层共享变量
 */
export function initTheme(
	themes?: XqTheme[],
	defaultConfig?: string | DefaultThemeConfig,
	isForce?: boolean,
	globalCss?: GlobalCssOption,
) {
	if (Array.isArray(themes)) {
		configProvider.initTheme(themes, defaultConfig, isForce, globalCss)
		return
	}
	configProvider.initTheme(defaultThemes as XqTheme[], defaultConfig, isForce, globalCss)
}

/** 设置暗黑模式并持久化 */
export function setDarkMode(mode: DarkMode) {
	configProvider.setDarkMode(mode)
}

/** 当前是否处于暗黑态 */
export function isInDarkMode(): boolean {
	return configProvider.isInDarkMode()
}

/** 在亮色与暗色之间切换（auto 时切到 dark） */
export function toggleDarkMode() {
	const current = configProvider.getDarkMode()
	const next: DarkMode = current === 'dark' ? 'light' : 'dark'
	setDarkMode(next)
}

export function useTheme() {
	const isDark = computed<boolean>(() => isDarkRef.value)
	const rootClass = computed<string>(() => {
		const theme = currentTheme.value
		const name = theme?.name || configProvider.getCurrentTheme()?.name || 'xq'
		return `xq-theme-${name} xq-theme-mode-${isDarkRef.value ? 'dark' : 'light'}`
	})
	return {
		// 响应式引用
		currentTheme,
		themes: themesRef,
		darkMode: darkModeRef,
		isDark,
		cssVars: configProvider.cssVarsRef,
		/** 运行期变量的内联样式串，绑定到页面根节点 :style（App / 小程序端主题落地） */
		cssText: configProvider.cssTextRef,
		/** 应绑定到页面根节点的类名 */
		rootClass,

		// 主题
		initTheme,
		setTheme,
		getCurrentTheme,
		getAvailableThemes,
		setThemeColor: (colors: Partial<import('../../types/global').XqThemeColor>) => configProvider.setThemeColor(colors),

		// 暗黑模式
		setDarkMode,
		isInDarkMode,
		toggleDarkMode,
	}
}

export default useTheme
