/**
 * 主题 token：内置基线色板（亮 / 暗）与预设主题。
 *
 * - 色板字段名统一命名规范。
 * - `BASE_LIGHT_CSS` / `BASE_DARK_CSS` 是无条件注入到所有主题最底层的基线变量。
 * - 暗色色板缺省时由 `configProvider` 用"亮色 + 基线暗色"自动推导。
 */
import type { XqTheme, XqThemeColor } from '../../types/global'

export type { XqTheme, XqThemeColor }

/** 内置基线主题名 */
export const BASE_THEME_NAME = 'xq'

/** 亮色基线色板（同时是组件内 `var(--xq-*, 回退值)` 的回退来源） */
export const lightPalette: XqThemeColor = {
	primary: '#4080ff',
	primaryDark: '#2d63cc',
	primaryDisabled: '#a0c4ff',
	primaryLight: '#eaf2ff',

	success: '#18b668',
	successDark: '#129252',
	successDisabled: '#8fd9b4',
	successLight: '#e6f8ee',

	warning: '#ff9f1a',
	warningDark: '#cc7f15',
	warningDisabled: '#ffcf8d',
	warningLight: '#fff4e5',

	error: '#fa5151',
	errorDark: '#c84141',
	errorDisabled: '#fba8a8',
	errorLight: '#feecec',

	info: '#909399',
	infoDark: '#73767a',
	infoDisabled: '#c8c9cc',
	infoLight: '#f4f4f5',

	whiteColor: '#ffffff',
	blackColor: '#000000',
	mainColor: '#303133',
	contentColor: '#606266',
	tipsColor: '#909399',
	lightColor: '#c0c4cc',
	textColorInverse: '#ffffff',
	borderColor: '#dcdfe6',
	dividerColor: '#e4e7ed',
	maskColor: 'rgba(0, 0, 0, 0.4)',
	shadowColor: 'rgba(0, 0, 0, 0.1)',
	bgColor: '#f3f4f6',
	bgWhite: '#ffffff',
	bgGrayLight: '#f1f1f1',
	bgGrayDark: '#2f343c',
	bgBlack: '#000000',
}

/** 暗色基线色板 */
export const darkPalette: XqThemeColor = {
	primary: '#6ba1ff',
	primaryDark: '#8ab4ff',
	primaryDisabled: '#3a4d73',
	primaryLight: '#1b2a45',

	success: '#4ade80',
	successDark: '#6ee7a0',
	successDisabled: '#2a4d3a',
	successLight: '#12301f',

	warning: '#fbbf24',
	warningDark: '#fcd34d',
	warningDisabled: '#4d3f1a',
	warningLight: '#3a2c0f',

	error: '#ff6b6b',
	errorDark: '#ff8787',
	errorDisabled: '#5a2a2a',
	errorLight: '#3b1717',

	info: '#a0a7b8',
	infoDark: '#b8becd',
	infoDisabled: '#3d414a',
	infoLight: '#24262b',

	whiteColor: '#f5f6f7',
	blackColor: '#f5f6f7',
	mainColor: '#f5f6f7',
	contentColor: '#c5c9d1',
	tipsColor: '#8a919f',
	lightColor: '#5c6370',
	textColorInverse: '#000000',
	borderColor: '#3a4251',
	dividerColor: '#2f343c',
	maskColor: 'rgba(0, 0, 0, 0.7)',
	shadowColor: 'rgba(0, 0, 0, 0.3)',
	bgColor: '#111827',
	bgWhite: '#1f2937',
	bgGrayLight: '#26303f',
	bgGrayDark: '#f5f7fa',
	bgBlack: '#ffffff',
}

/** 基线 CSS 变量（亮色） */
export const BASE_LIGHT_CSS: Record<string, string> = {
	'--xq-background': '#ffffff',
	'--xq-surface': '#f7f8fa',
	'--xq-text': '#303133',
}

/** 基线 CSS 变量（暗色） */
export const BASE_DARK_CSS: Record<string, string> = {
	'--xq-background': '#0f1115',
	'--xq-surface': '#1c2233',
	'--xq-text': '#f5f6f7',
}

/**
 * 结构性 token：这些颜色描述"背景 / 文字 / 边框"等结构，不参与"亮色推导暗色"，
 * 暗色下直接用基线暗色的同名值。
 */
export const STRUCTURAL_TOKENS = new Set<string>([
	'bgColor',
	'bgWhite',
	'bgGrayLight',
	'bgGrayDark',
	'bgBlack',
	'borderColor',
	'lightColor',
	'mainColor',
	'contentColor',
	'tipsColor',
	'whiteColor',
	'blackColor',
	'dividerColor',
	'maskColor',
	'shadowColor',
	'textColorInverse',
])

/** 内置默认主题（仅承担"未配置时的兜底"与"同名主题的基线来源"） */
export const defaultThemes: XqTheme[] = [
	{
		name: BASE_THEME_NAME,
		label: '默认蓝',
		description: 'Xq UI X 内置主题，支持亮色与暗黑模式',
		color: { ...lightPalette },
		darkColor: { ...darkPalette },
		css: { ...BASE_LIGHT_CSS },
		darkCss: { ...BASE_DARK_CSS },
	},
]

export default lightPalette
