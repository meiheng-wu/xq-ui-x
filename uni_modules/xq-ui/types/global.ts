/**
 * 全局类型定义。
 *  */

import type { XqDebugLevel } from '../libs/config/config'

/** 暗黑模式设置 */
export type DarkMode = 'auto' | 'light' | 'dark'

/** 调试模式 */
export type DebugMode = boolean | XqDebugLevel | XqDebugLevel[]

/** 主题色类型（组件 type 属性的取值） */
export type ThemeType = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'

/**
 * 主题色板。
 * 每个语义色都有 base / Dark / Disabled / Light 四档。
 */
export interface XqThemeColor {
	primary: string
	primaryDark: string
	primaryDisabled: string
	primaryLight: string
	success: string
	successDark: string
	successDisabled: string
	successLight: string
	warning: string
	warningDark: string
	warningDisabled: string
	warningLight: string
	error: string
	errorDark: string
	errorDisabled: string
	errorLight: string
	info: string
	infoDark: string
	infoDisabled: string
	infoLight: string
	whiteColor: string
	blackColor: string
	mainColor: string
	contentColor: string
	tipsColor: string
	lightColor: string
	textColorInverse: string
	borderColor: string
	dividerColor: string
	maskColor: string
	shadowColor: string
	bgColor: string
	bgWhite: string
	bgGrayLight: string
	bgGrayDark: string
	bgBlack: string
}

/** 可用于 `color` 的键 */
export type ColorType = keyof XqThemeColor

/** 单个主题 */
export interface XqTheme {
	/** 唯一名称 */
	name: string
	/** 展示名 */
	label?: string
	/** 描述 */
	description?: string
	/** 亮色色板（可只传部分，缺省回退内置基线） */
	color?: Partial<XqThemeColor>
	/** 暗色色板（缺省由亮色 + 基线暗色自动推导） */
	darkColor?: Partial<XqThemeColor>
	/** 主题级自定义 CSS 变量（亮） */
	css?: Record<string, string>
	/** 主题级自定义 CSS 变量（暗） */
	darkCss?: Record<string, string>
}

/** 颜色名（含所有色板键） */
export type XqColorName = ColorType

/**
 * 语言包：`name` + 任意分组的文案。
 * @typeParam TSchema 文案分组结构（默认宽松；传入内置 schema 可获得键名提示与校验）
 */
export type XqLocale<TSchema extends Record<string, unknown> = Record<string, unknown>> = {
	name: string
	label?: string
	locale?: string
} & TSchema

/**
 * 内置语言包的分组结构（由 zh-CN 语言包推导，en-US 与之严格对齐）。
 * 业务方扩展自定义语言包时可 `XqLocale<Partial<XqLocaleSchema> & { myGroup: {...} }>`。
 */
export type XqLocaleSchema = typeof import('../locale/lang/zh-CN').default

/** 内置语言包的顶层分组名 */
export type XqLocaleNamespace = keyof XqLocaleSchema

/**
 * 内置文案的完整键名（`命名空间.键`），由 zh-CN 语言包自动推导。
 * 用法：`t('xqModal.confirmText')` 拼错键名时编辑器会直接报红。
 */
export type XqLocaleKey = XqFlatLocaleKeys<XqLocaleSchema>

/** 把嵌套文案结构拍平为 `a.b` 形式的键名联合类型（仅拍平一层分组） */
export type XqFlatLocaleKeys<T, Prefix extends string = ''> = {
	[K in keyof T & string]: T[K] extends Record<string, string>
		? `${Prefix}${K}.${keyof T[K] & string}`
		: `${Prefix}${K}`
}[keyof T & string]

/** 安装选项：主题配置 */
export interface XqThemeOptions {
	themes: XqTheme[]
	defaultTheme?: string
	defaultDarkMode?: DarkMode
	isForce?: boolean
	/** 顶层共享变量，广播到全部主题（主题自身同名 key 优先） */
	css?: Record<string, string>
	darkCss?: Record<string, string>
}

/** 安装选项：语言配置 */
export interface XqLocaleOptions {
	/** 部分覆盖内置语言包 */
	locales?: XqLocale[]
	defaultLocale?: string
	isForce?: boolean
}

/** `app.use(xqUi, options)` 的完整选项 */
export interface XqOptions {
	theme?: XqTheme[] | XqThemeOptions | Record<string, unknown>
	locale?: string | XqLocale[] | XqLocaleOptions
	debugMode?: DebugMode
	config?: {
		unit?: 'px' | 'rpx'
	}
}

/** tabBar 项 */
export interface TabbarItem {
	text: string
	iconPath?: string
	selectedIconPath?: string
	pagePath: string
	customIcon?: boolean
	midButton?: boolean
	[key: string]: unknown
}

/** tabs 项 */
export interface TabsItem {
	name: string
	hidden?: boolean
	count?: number
	[key: string]: unknown
}

/** 安全区信息 */
export interface SafeAreaInsets {
	top: number
	bottom: number
	left: number
	right: number
}

/** 元素尺寸信息 */
export interface XqRect {
	width: number
	height: number
	top: number
	left: number
	right: number
	bottom: number
	x?: number
	y?: number
	dataset?: Record<string, unknown>
	id?: string
}
