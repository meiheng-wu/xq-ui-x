/**
 * ConfigProvider：管理主题初始化 / 切换 / 持久化，以及内置文案（i18n）。
 *
 * 主题落地分两层：
 *   1) 编译期：`theme/index.scss` 为每个预设主题生成 `.xq-theme-<name>` 类块（亮 + 暗媒体查询）。
 *      切换预设主题只需把类打到页面根节点，零运行时成本，App 端稳定。
 *   2) 运行期：用户通过 `color` 自定义的色板，编译期不可知，由这里计算出 `--xq-*` 变量表，
 *      存入响应式 `cssVarsRef`。Web 端直接 setProperty 到 documentElement；
 *      App 端由 `xq-config-provider` 组件或页面根节点以内联 style 下发（`useTheme().cssVars`）。
 *
 * 暗色推导：主题只给了亮色时，暗色 = 亮色与基线暗色按比例混合，结构性 token 直接取基线暗色。
 */
import { ref } from 'vue'
import type { DarkMode, XqLocale, XqTheme, XqThemeColor, XqThemeOptions } from '../../types/global'
import { config, isDebugMode } from '../config/config'
import {
	BASE_DARK_CSS,
	BASE_LIGHT_CSS,
	STRUCTURAL_TOKENS,
	darkPalette,
	defaultThemes,
	lightPalette,
} from '../config/theme-tokens'
import { color as reactiveColor } from '../config/color'
import { getSystemDarkMode } from './system-theme'
import * as localePack from '../../locale'
import { syncTabBarIcons } from '../function/tabbar-tint'

const THEME_STORAGE_KEY = 'xq-ui-theme'
const DARK_MODE_STORAGE_KEY = 'xq-ui-theme-mode'
const LOCALE_STORAGE_KEY = 'xq-ui-locale'

/** 1x1 透明 GIF：tabBar 图标染色时替换 img 内容，原图只作 alpha 遮罩 */
const TABBAR_ICON_PLACEHOLDER =
	'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

/** 扁平单主题允许携带的元信息字段，其余字段一律视为颜色 token */
const THEME_META_KEYS = [
	'themes',
	'css',
	'darkCss',
	'darkColor',
	'label',
	'description',
	'name',
	'defaultTheme',
	'defaultDarkMode',
	'isForce',
]

export type DefaultThemeConfig = {
	defaultTheme?: string
	defaultDarkMode?: DarkMode
}

/** 顶层共享变量（广播到全部主题，主题自身同名 key 优先） */
export type GlobalCssOption = {
	css?: Record<string, string>
	darkCss?: Record<string, string>
}

export type ResolvedThemeOption = {
	themes?: XqTheme[]
	defaultConfig?: DefaultThemeConfig
	isForce?: boolean
	globalCss?: GlobalCssOption
}

/** 根节点绑定载荷：类名 + 内联变量字符串 */
export interface RootPayload {
	/** 预设主题类名 + 亮暗类名，如 `xq-theme-purple xq-theme-mode-dark` */
	className: string
	/** 运行期变量的内联样式串，如 `--xq-color-primary:#7c3aed;...` */
	cssText: string
}

/**
 * 把三种主题配置形态归一化为统一的 XqTheme[]：
 * ① XqTheme[]：多主题
 * ② { themes, defaultTheme, defaultDarkMode, isForce, css?, darkCss? }：多主题 + 共享变量
 * ③ 扁平单主题 { primary, success, ..., css?, darkCss?, darkColor?, label?, name? }
 */
export function resolveThemeOption(opt?: XqThemeOptions | XqTheme[] | Record<string, unknown>): ResolvedThemeOption {
	if (!opt) {
		return {}
	}
	if (Array.isArray(opt)) {
		return { themes: opt }
	}
	const record = opt as Record<string, unknown>
	if (Array.isArray(record.themes)) {
		return {
			themes: record.themes as XqTheme[],
			defaultConfig: {
				defaultTheme: record.defaultTheme as string | undefined,
				defaultDarkMode: record.defaultDarkMode as DarkMode | undefined,
			},
			isForce: record.isForce as boolean | undefined,
			globalCss: {
				css: record.css as Record<string, string> | undefined,
				darkCss: record.darkCss as Record<string, string> | undefined,
			},
		}
	}
	// ③ 扁平单主题：剔除元信息字段后，其余字段视为颜色 token
	// UTS 不支持 delete 操作符：重建时跳过元信息字段
	const colorTokens: Record<string, unknown> = {}
	Object.keys(record).forEach((key) => {
		if (THEME_META_KEYS.indexOf(key) > -1) return
		colorTokens[key] = record[key]
	})
	const base = defaultThemes[0]
	const merged: XqTheme = {
		...base,
		name: (record.name as string) || base.name,
		label: (record.label as string) ?? base.label,
		description: (record.description as string) ?? base.description,
		color: { ...base.color, ...(colorTokens as Partial<XqThemeColor>) },
		darkColor: inheritBaseDarkColor(
			colorTokens as Partial<XqThemeColor>,
			base.darkColor,
			record.darkColor as Partial<XqThemeColor> | undefined,
		),
		css: { ...(base.css || {}), ...((record.css as Record<string, string>) || {}) },
		darkCss: { ...(base.darkCss || {}), ...((record.darkCss as Record<string, string>) || {}) },
	}
	return {
		themes: [merged],
		defaultConfig: { defaultTheme: merged.name, defaultDarkMode: record.defaultDarkMode as DarkMode | undefined },
		isForce: record.isForce as boolean | undefined,
	}
}

/**
 * 计算主题的暗色 token：以基线暗色为底，用户显式声明的暗色优先。
 * 用户改过亮色的同名 key 会从基线中摘除，交给暗色推导重新生成，
 * 避免改了 primary 但暗黑下仍显示基线色。
 */
function inheritBaseDarkColor(
	colorOverrides?: Partial<XqThemeColor>,
	baseDark?: Partial<XqThemeColor>,
	ownDark?: Partial<XqThemeColor>,
): Partial<XqThemeColor> | undefined {
	// UTS 不支持 delete 操作符：改为重建时剔除。原逻辑 = 暗色基线中
	// 被亮色覆盖、且暗色未显式声明的键需要剔除，其余保留
	const baseDarkRecord = (baseDark || {}) as Record<string, unknown>
	const overriddenKeys = Object.keys(colorOverrides || {})
	const inherited: Record<string, unknown> = {}
	Object.keys(baseDarkRecord).forEach((key) => {
		const isOverridden = overriddenKeys.indexOf(key) > -1
		const ownDarkHas = ownDark !== undefined && ownDark !== null && Object.prototype.hasOwnProperty.call(ownDark, key)
		if (isOverridden && !ownDarkHas) return
		inherited[key] = baseDarkRecord[key]
	})
	if (!Object.keys(inherited).length) {
		return ownDark
	}
	return { ...(inherited as Partial<XqThemeColor>), ...(ownDark || {}) }
}

/**
 * 调色板键名 → CSS 变量名。
 * 必须与 `theme/variables.scss` 里发布的键名完全一致，否则运行期注入的变量
 * 与 SCSS 里的同名变量对不上（例如 bgWhite 若推导成 --xq-bg-white，
 * 而 SCSS 里是 --xq-bg-color-white，暗色就会串到亮色里）。
 */
const PALETTE_VAR_MAP: Record<string, string> = {
	primary: '--xq-color-primary',
	primaryDark: '--xq-color-primary-dark',
	primaryDisabled: '--xq-color-primary-disabled',
	primaryLight: '--xq-color-primary-light',
	success: '--xq-color-success',
	successDark: '--xq-color-success-dark',
	successDisabled: '--xq-color-success-disabled',
	successLight: '--xq-color-success-light',
	warning: '--xq-color-warning',
	warningDark: '--xq-color-warning-dark',
	warningDisabled: '--xq-color-warning-disabled',
	warningLight: '--xq-color-warning-light',
	error: '--xq-color-error',
	errorDark: '--xq-color-error-dark',
	errorDisabled: '--xq-color-error-disabled',
	errorLight: '--xq-color-error-light',
	info: '--xq-color-info',
	infoDark: '--xq-color-info-dark',
	infoDisabled: '--xq-color-info-disabled',
	infoLight: '--xq-color-info-light',
	whiteColor: '--xq-white',
	blackColor: '--xq-black',
	mainColor: '--xq-text-color',
	contentColor: '--xq-text-color-content',
	tipsColor: '--xq-text-color-tips',
	lightColor: '--xq-text-color-light',
	textColorInverse: '--xq-text-color-inverse',
	borderColor: '--xq-border-color',
	dividerColor: '--xq-divider-color',
	maskColor: '--xq-mask-color',
	shadowColor: '--xq-shadow-color',
	bgColor: '--xq-bg-color',
	bgWhite: '--xq-bg-color-white',
	bgGrayLight: '--xq-bg-color-gray-light',
	bgGrayDark: '--xq-bg-color-gray-dark',
	bgBlack: '--xq-bg-color-black',
}

/** 颜色 token 键名 → CSS 变量名：primaryLight → --xq-color-primary-light */
function toCssVarName(key: string): string {
	const mapped = PALETTE_VAR_MAP[key]
	if (mapped !== undefined) return mapped
	if (key.startsWith('color-')) return `--xq-${key}`
	const types = config.type
	const kebab = key
		.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
		.replace(/[\s_]+/g, '-')
		.toLowerCase()
	if (types.some((type) => key.startsWith(type))) {
		return `--xq-color-${kebab}`
	}
	return `--xq-${kebab}`
}

/** 为 #rrggbb 追加 `-rgb` 变量，便于业务方写 rgba(var(--xq-xxx-rgb), .1) */
function attachRgbVar(target: Record<string, string>, varName: string, value: string): void {
	if (typeof value !== 'string') return
	const hex = value.startsWith('#') ? value.slice(1) : ''
	if (!/^[0-9a-fA-F]{6}$/.test(hex)) return
	const r = parseInt(hex.slice(0, 2), 16)
	const g = parseInt(hex.slice(2, 4), 16)
	const b = parseInt(hex.slice(4, 6), 16)
	target[`${varName}-rgb`] = `${r}, ${g}, ${b}`
}

export class ConfigProvider {
	public themesRef = ref<XqTheme[]>([])
	public currentThemeRef = ref<XqTheme | null>(null)
	public darkModeRef = ref<DarkMode>(config.defaultDarkMode)
	/** 运行期计算出的 `--xq-*` 变量表（含用户自定义色板与主题级 css） */
	public cssVarsRef = ref<Record<string, string>>({})
	/** 根节点内联样式串（varsToCssText(cssVarsRef)），供 xq-config-provider 直接绑定 */
	public cssTextRef = ref<string>('')
	/** 当前是否处于暗黑态（响应式） */
	public isDarkRef = ref<boolean>(false)
	// i18n 状态
	public localesRef = ref<XqLocale[]>([])
	public currentLocaleRef = ref<XqLocale | null>(null)

	private baseColorTokens: Partial<XqThemeColor> = lightPalette
	private baseDarkColorTokens: Partial<XqThemeColor> = darkPalette
	private globalCss: GlobalCssOption = {}
	private initialized = false
	private systemListenerBound = false
	private lastAppliedCssKeys: string[] = []
	private webObserver: MutationObserver | null = null
	/** 页面根节点挂类 / 内联变量的回调（由 xq-config-provider 注册） */
	private rootBinders = new Set<(payload: RootPayload) => void>()
	/** 主题变化监听器（setTheme / initTheme 首次落定时派发） */
	private themeListeners = new Set<(themeName: string) => void>()
	/** 暗黑模式变化监听器（setDarkMode / 系统主题联动派发，参数为三态 mode） */
	private modeListeners = new Set<(mode: DarkMode) => void>()

	/** 注册主题变化监听器，返回解绑函数 */
	onThemeChange(listener: (themeName: string) => void): () => void {
		this.themeListeners.add(listener)
		return () => {
			this.themeListeners.delete(listener)
		}
	}

	/** 注册暗黑模式变化监听器，返回解绑函数 */
	onModeChange(listener: (mode: DarkMode) => void): () => void {
		this.modeListeners.add(listener)
		return () => {
			this.modeListeners.delete(listener)
		}
	}

	private emitThemeChange(themeName: string) {
		this.themeListeners.forEach((listener) => {
			try {
				listener(themeName)
			} catch (e) {
				if (isDebugMode('error')) console.error('[xq-ui] theme listener error', e)
			}
		})
	}

	private emitModeChange(mode: DarkMode) {
		this.modeListeners.forEach((listener) => {
			try {
				listener(mode)
			} catch (e) {
				if (isDebugMode('error')) console.error('[xq-ui] mode listener error', e)
			}
		})
	}

	/** 是否已初始化 */
	isInitialized(): boolean {
		return this.initialized
	}

	/**
	 * 初始化主题系统
	 * @param themes 可用主题数组
	 * @param defaultConfig 默认主题 / 默认暗黑模式
	 * @param isForce 是否强制使用默认值（忽略本地已保存）
	 * @param globalCss 顶层共享变量
	 */
	initTheme(themes?: XqTheme[], defaultConfig?: string | DefaultThemeConfig, isForce?: boolean, globalCss?: GlobalCssOption) {
		this.globalCss = globalCss || {}
		const normalizedThemes = this.applyGlobalCss(this.normalizeThemes(themes))
		if (!normalizedThemes.length) {
			if (isDebugMode('warn')) console.warn('[xq-ui] initTheme called with empty themes')
			return
		}
		if (defaultConfig) {
			if (typeof defaultConfig === 'string') {
				config.defaultTheme = defaultConfig || config.defaultTheme
			} else {
				config.defaultTheme = defaultConfig.defaultTheme || config.defaultTheme
				config.defaultDarkMode = defaultConfig.defaultDarkMode || config.defaultDarkMode
			}
		}
		this.themesRef.value = normalizedThemes.slice()

		const saved = this.readStorage<string>(THEME_STORAGE_KEY)
		let initialName = saved || config.defaultTheme || this.themesRef.value[0].name
		if (isForce && config.defaultTheme) initialName = config.defaultTheme
		let found = this.themesRef.value.find((t) => t.name === initialName)
		if (!found) found = this.themesRef.value.find((t) => t.name === config.defaultTheme)
		if (!found) found = this.themesRef.value[0]
		// 默认主题名指向不存在的主题时，回写为实际生效值，避免 config.defaultTheme 成为脏值
		if (!this.themesRef.value.some((t) => t.name === config.defaultTheme)) {
			config.defaultTheme = found.name
		}
		this.currentThemeRef.value = found
		this.initDarkMode(config.defaultDarkMode, isForce)
		this.initialized = true
		this.bindSystemListener()
		this.applyTheme(found)
		if (isDebugMode()) console.log('[xq-ui] theme initialized:', found.name, 'darkMode=', this.darkModeRef.value)
	}

	/** 初始化暗黑模式设置 */
	initDarkMode(darkMode?: DarkMode, isForce?: boolean) {
		const savedDarkMode = this.readStorage<DarkMode>(DARK_MODE_STORAGE_KEY)
		let value = savedDarkMode || darkMode || config.defaultDarkMode
		if (isForce && darkMode) value = darkMode
		if (value !== 'auto' && value !== 'light' && value !== 'dark') {
			value = 'auto'
		}
		this.darkModeRef.value = value
	}

	/**
	 * 初始化内置文案（i18n）
	 * @param locales 可选的 locale 列表（对象数组，包含 name 字段）
	 * @param defaultLocaleName 可选默认 locale 名称
	 */
	initLocales(locales?: XqLocale[], defaultLocaleName?: string, isForce?: boolean) {
		const normalized = this.normalizeLocales(locales)
		if (!normalized.length) {
			return
		}
		this.localesRef.value = normalized.slice()
		const saved = this.readStorage<string>(LOCALE_STORAGE_KEY)
		let initialName = saved || defaultLocaleName || config.defaultLocale
		if (isForce && defaultLocaleName) initialName = defaultLocaleName
		let found = this.localesRef.value.find((l) => l.name === initialName)
		if (!found) found = this.localesRef.value.find((l) => l.name === config.defaultLocale)
		if (!found) found = this.localesRef.value[0]
		this.currentLocaleRef.value = found
		if (isDebugMode()) console.log('[xq-ui] locales initialized:', found?.name)
	}

	/** 归一化 locale 配置：内置语言包 + 用户覆盖（同名浅合并，嵌套对象递归一层） */
	private normalizeLocales(locales?: XqLocale[]): XqLocale[] {
		let builtinList: XqLocale[] = []
		try {
			builtinList = (Object.values(localePack || {}) as unknown[])
				.filter((v) => !!v && typeof v === 'object' && 'name' in (v as object))
				.map((v) => ({ ...(v as object) }) as XqLocale)
		} catch (e) {
			if (isDebugMode('error')) console.error('[xq-ui] read builtin locale failed', e)
		}
		const map = new Map<string, XqLocale>()
		builtinList.forEach((item) => {
			if (item?.name) map.set(item.name, { ...item })
		})
		if (!Array.isArray(locales) || !locales.length) {
			return Array.from(map.values())
		}
		locales.forEach((loc) => {
			if (!loc?.name) return
			const existing = map.get(loc.name)
			if (!existing) {
				map.set(loc.name, { ...loc })
				return
			}
			const merged: XqLocale = { ...existing }
			Object.keys(loc).forEach((k) => {
				const v = (loc as Record<string, unknown>)[k]
				const cur = (merged as Record<string, unknown>)[k]
				const isObj = v != null && typeof v === 'object' && !Array.isArray(v)
				if (isObj && cur != null && typeof cur === 'object' && !Array.isArray(cur)) {
					;(merged as Record<string, unknown>)[k] = { ...(cur as object), ...(v as object) }
				} else {
					;(merged as Record<string, unknown>)[k] = v
				}
			})
			map.set(loc.name, merged)
		})
		return Array.from(map.values())
	}

	getLocales(): XqLocale[] {
		return this.localesRef.value.slice()
	}

	getCurrentLocale(): XqLocale | null {
		return this.currentLocaleRef.value
	}

	setLocale(localeName: string) {
		if (!this.localesRef.value.length) {
			if (isDebugMode('warn')) console.warn('[xq-ui] setLocale called but locales list empty')
			return
		}
		const locale = this.localesRef.value.find((l) => l.name === localeName)
		if (!locale) {
			if (isDebugMode('warn')) console.warn('[xq-ui] locale not found:', localeName)
			return
		}
		this.currentLocaleRef.value = locale
		this.writeStorage(LOCALE_STORAGE_KEY, localeName)
	}

	/** 翻译：支持 `a.b.c` 路径与 `{0}` / `{name}` 插值 */
	t(key: string, replacements?: unknown[] | Record<string, unknown>, localeName?: string): string {
		if (!this.localesRef.value.length) {
			this.initLocales()
		}
		const localeObj =
			(localeName && this.localesRef.value.find((l) => l.name === localeName)) || this.currentLocaleRef.value
		if (!localeObj) return key
		const parts = key.split('.')
		let cur: unknown = localeObj
		for (let i = 0; i < parts.length; i++) {
			if (cur == null) break
			cur = (cur as Record<string, unknown>)[parts[i]]
		}
		let text = typeof cur === 'string' ? cur : key
		if (replacements != null) {
			if (Array.isArray(replacements)) {
				replacements.forEach((val, idx) => {
					text = text.split(`{${idx}}`).join(String(val))
				})
			} else if (typeof replacements === 'object') {
				Object.keys(replacements).forEach((k) => {
					text = text.split(`{${k}}`).join(String((replacements as Record<string, unknown>)[k]))
				})
			}
		}
		return text
	}

	getThemes(): XqTheme[] {
		return this.themesRef.value.slice()
	}

	getCurrentTheme(): XqTheme | null {
		return this.currentThemeRef.value
	}

	/** 切换主题并持久化 */
	setTheme(themeName: string) {
		if (!this.themesRef.value.length) {
			if (isDebugMode('warn')) console.warn('[xq-ui] setTheme called but themes list empty')
			return
		}
		const theme = this.themesRef.value.find((t) => t.name === themeName)
		if (!theme) {
			if (isDebugMode('warn')) console.warn('[xq-ui] theme not found:', themeName)
			return
		}
		const changed = this.currentThemeRef.value?.name !== theme.name
		this.currentThemeRef.value = theme
		this.writeStorage(THEME_STORAGE_KEY, themeName)
		this.applyTheme(theme)
		if (changed) this.emitThemeChange(theme.name)
	}

	/**
	 * 运行时更新当前主题颜色并应用（不持久化）。
	 * 用新对象替换 currentThemeRef，而不是改嵌套字段——themesRef 里存的是同一个引用，
	 * 原地修改会把运行时改色静默写进主题定义，切走再切回仍是被改过的颜色。
	 */
	setThemeColor(colors: Partial<XqThemeColor>) {
		if (!colors || !Object.keys(colors).length) return
		if (!this.currentThemeRef.value) {
			if (isDebugMode('warn')) console.warn('[xq-ui] setThemeColor called but no current theme')
			return
		}
		const mode = this.getActiveMode()
		const current = this.currentThemeRef.value
		const next: XqTheme = mode === 'dark' ? { ...current, darkColor: { ...(current.darkColor || {}), ...colors } } : { ...current, color: { ...(current.color || {}), ...colors } }
		this.currentThemeRef.value = next
		this.applyTheme(next)
	}

	getDarkMode(): DarkMode {
		return this.darkModeRef.value
	}

	/** 设置暗黑模式并持久化 */
	setDarkMode(mode: DarkMode) {
		const changed = this.darkModeRef.value !== mode
		this.darkModeRef.value = mode
		this.writeStorage(DARK_MODE_STORAGE_KEY, mode)
		this.applyTheme(this.currentThemeRef.value)
		if (changed) this.emitModeChange(mode)
	}

	/** 当前是否处于暗黑态 */
	isInDarkMode(): boolean {
		const mode = this.darkModeRef.value
		if (mode === 'dark') return true
		if (mode === 'light') return false
		return getSystemDarkMode() === 'dark'
	}

	/** 注册页面根节点绑定器，返回解绑函数 */
	registerRootBinder(binder: (payload: RootPayload) => void): () => void {
		this.rootBinders.add(binder)
		// 立即同步一次当前状态
		binder(this.buildRootPayload())
		return () => {
			this.rootBinders.delete(binder)
		}
	}

	/** 当前应打到页面根节点的类名 + 内联变量 */
	getRootPayload(): RootPayload {
		return this.buildRootPayload()
	}

	/** 归一化主题配置，保证始终至少有一个可用主题 */
	private normalizeThemes(themes?: XqTheme[]): XqTheme[] {
		if (Array.isArray(themes) && themes.length) {
			return this.mergeThemes(themes)
		}
		if (Array.isArray(themes) && isDebugMode('warn')) {
			console.warn('[xq-ui] 传入空主题数组，已回退到内置主题')
		}
		return this.mergeThemes(defaultThemes)
	}

	/** 合并主题列表（同名项覆盖，并按基线补齐未声明的字段） */
	private mergeThemes(lists: XqTheme[]): XqTheme[] {
		const map = new Map<string, XqTheme>()
		lists.forEach((theme) => {
			const base = map.get(theme.name) || defaultThemes.find((t) => t.name === theme.name)
			const normalized = this.ensureDarkVariant({
				...base,
				...theme,
				label: theme.label ?? base?.label,
				description: theme.description ?? base?.description,
				color: { ...(this.baseColorTokens || {}), ...(base?.color || {}), ...(theme.color || {}) },
				darkColor: inheritBaseDarkColor(theme.color, base?.darkColor, theme.darkColor),
				css: { ...(base?.css || {}), ...(theme.css || {}) },
				darkCss: { ...(base?.darkCss || {}), ...(theme.darkCss || {}) },
			})
			map.set(normalized.name, normalized)
		})
		return Array.from(map.values())
	}

	/** 顶层共享变量广播到全部主题，主题自身同名 key 优先 */
	private applyGlobalCss(themes: XqTheme[]): XqTheme[] {
		const { css, darkCss } = this.globalCss || {}
		if (!css && !darkCss) return themes
		return themes.map((theme) => ({
			...theme,
			css: { ...(css || {}), ...(theme.css || {}) },
			darkCss: { ...(darkCss || {}), ...(theme.darkCss || {}) },
		}))
	}

	/** 保证每个主题都有完整暗色色板 */
	private ensureDarkVariant(theme: XqTheme): XqTheme {
		const provided = theme.darkColor || {}
		const generated = this.generateDarkFromLight(theme.color || {}, provided)
		return {
			...theme,
			darkColor: { ...(this.baseDarkColorTokens || {}), ...generated, ...provided },
		}
	}

	/** 非结构性 token：未显式给暗色时，由亮色与基线暗色混合推导 */
	private generateDarkFromLight(palette: Partial<XqThemeColor>, provided: Partial<XqThemeColor>): Partial<XqThemeColor> {
		const result: Record<string, string> = {}
		Object.entries(palette || {}).forEach(([key, value]) => {
			if (typeof value !== 'string') return
			if (STRUCTURAL_TOKENS.has(key)) return
			if (Object.prototype.hasOwnProperty.call(provided, key)) return
			const fallback = (this.baseDarkColorTokens as Record<string, string> | undefined)?.[key]
			result[key] = this.createDarkVariantFromLight(value, fallback)
		})
		return result
	}

	private createDarkVariantFromLight(color: string, fallback?: string): string {
		const normalized = this.normalizeHex(color)
		const fallbackHex = fallback ? this.normalizeHex(fallback) : null
		if (normalized && fallbackHex) {
			return this.mixHex(normalized, fallbackHex, 0.6)
		}
		if (fallbackHex) return fallbackHex
		return normalized || color
	}

	private normalizeHex(color: string): string | null {
		if (!color) return null
		const hex = color.trim()
		if (/^#([0-9a-fA-F]{6})$/.test(hex)) return hex.toLowerCase()
		return null
	}

	private mixHex(fromHex: string, toHex: string, ratio: number): string {
		const from = this.hexToRgb(fromHex)
		const to = this.hexToRgb(toHex)
		if (!from || !to) return toHex
		const clamp = (val: number) => Math.min(255, Math.max(0, Math.round(val)))
		const r = clamp(from.r * (1 - ratio) + to.r * ratio)
		const g = clamp(from.g * (1 - ratio) + to.g * ratio)
		const b = clamp(from.b * (1 - ratio) + to.b * ratio)
		return this.rgbToHex(r, g, b)
	}

	private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
		const match = /^#([0-9a-fA-F]{6})$/.exec(hex)
		if (!match) return null
		return {
			r: parseInt(match[1].slice(0, 2), 16),
			g: parseInt(match[1].slice(2, 4), 16),
			b: parseInt(match[1].slice(4, 6), 16),
		}
	}

	private rgbToHex(r: number, g: number, b: number): string {
		const toHex = (val: number) => val.toString(16).padStart(2, '0')
		return `#${toHex(r)}${toHex(g)}${toHex(b)}`
	}

	/** 同步响应式 `color` 对象，确保所有用 `$xq.color` 的地方响应式更新 */
	private syncRuntimeTheme(palette: Partial<XqThemeColor>) {
		try {
			const defaultPalette = this.getActiveMode() === 'dark' ? this.baseDarkColorTokens : this.baseColorTokens
			const merged = { ...defaultPalette, ...palette }
			Object.keys(merged).forEach((key) => {
				const value = (merged as Record<string, string | undefined>)[key]
				if (value != null) {
					;(reactiveColor as unknown as Record<string, string>)[key] = value
				}
			})
		} catch (e) {
			if (isDebugMode('error')) console.error('[xq-ui] sync runtime theme failed', e)
		}
	}

	private getActiveMode(): 'light' | 'dark' {
		return this.isInDarkMode() ? 'dark' : 'light'
	}

	private getPaletteForMode(theme: XqTheme, mode: 'light' | 'dark'): Partial<XqThemeColor> {
		if (mode === 'dark') {
			return theme.darkColor && Object.keys(theme.darkColor).length ? theme.darkColor : theme.color || {}
		}
		return theme.color || {}
	}

	/** 暗黑下以 darkCss 覆盖 css，未在 darkCss 中声明的键回退到 css */
	private getCssOverrides(theme: XqTheme, mode: 'light' | 'dark'): Record<string, string> {
		if (mode === 'dark') {
			return { ...(theme.css || {}), ...(theme.darkCss || {}) }
		}
		return theme.css || {}
	}

	/** 构建 `--xq-*` 变量映射表 */
	private buildCssVarMap(theme: XqTheme, mode: 'light' | 'dark'): Record<string, string> {
		const map: Record<string, string> = {
			...(mode === 'dark' ? BASE_DARK_CSS : BASE_LIGHT_CSS),
			'--xq-theme-mode': mode,
		}
		const palette = this.getPaletteForMode(theme, mode)
		const cssOverrides = this.getCssOverrides(theme, mode)
		const applyEntry = (key: string, value: string | number | undefined | null) => {
			if (value == null) return
			const strValue = String(value)
			if (key.startsWith('--')) {
				map[key] = strValue
				attachRgbVar(map, key, strValue)
				return
			}
			const cssVarName = toCssVarName(key)
			map[cssVarName] = strValue
			attachRgbVar(map, cssVarName, strValue)
		}
		Object.entries(palette || {}).forEach(([key, value]) => applyEntry(key, value as string))
		Object.entries(cssOverrides || {}).forEach(([key, value]) => applyEntry(key, value))
		return map
	}

	private readStorage<T>(key: string): T | null {
		try {
			const value = uni.getStorageSync(key)
			return (value === '' || value == null ? null : (value as T)) as T | null
		} catch (e) {
			if (isDebugMode('error')) console.error('[xq-ui] failed to read storage', e)
			return null
		}
	}

	private writeStorage(key: string, value: unknown) {
		try {
			uni.setStorageSync(key, value)
		} catch (e) {
			if (isDebugMode('error')) console.error('[xq-ui] failed to write storage', e)
		}
	}

	/** Web 端：把变量注入 documentElement */
	private flushCssVars(vars: Record<string, string>) {
		// #ifdef WEB
		if (typeof document === 'undefined' || document.documentElement === null) return
		const root = document.documentElement
		this.lastAppliedCssKeys.forEach((key) => {
			root.style.removeProperty(key)
		})
		Object.entries(vars).forEach(([key, value]) => {
			root.style.setProperty(key, value)
		})
		this.lastAppliedCssKeys = Object.keys(vars)
		// #endif
	}

	/** Web 端：更新 html 上的主题模式类，供业务方写 `.xq-theme-dark .xxx` 这类全局样式 */
	private updateDocumentMode(mode: 'light' | 'dark') {
		// #ifdef WEB
		if (typeof document === 'undefined' || document.documentElement === null) return
		const root = document.documentElement
		root.dataset.xqThemeMode = mode
		root.classList.remove('xq-theme-light', 'xq-theme-dark')
		root.classList.add(`xq-theme-${mode}`)
		// #endif
	}

	/** 把变量表转成内联 style 串 */
	private varsToCssText(vars: Record<string, string>): string {
		return Object.entries(vars)
			.map(([key, value]) => `${key}:${value}`)
			.join(';')
	}

	private buildRootPayload(): RootPayload {
		const theme = this.currentThemeRef.value
		const mode = this.getActiveMode()
		const themeName = theme?.name || config.defaultTheme
		return {
			className: `xq-theme-${themeName} xq-theme-mode-${mode}`,
			cssText: this.varsToCssText(this.cssVarsRef.value),
		}
	}

	/**
	 * 监听系统主题变化（auto 模式下跟随）。
	 * - App：uni.onAppThemeChange（蒸汽模式下会同步刷新媒体查询匹配的样式）
	 * - Web：uni.onHostThemeChange + matchMedia
	 * - 小程序：uni.onThemeChange
	 */
	private bindSystemListener() {
		if (this.systemListenerBound) return
		this.systemListenerBound = true
		// #ifdef APP
		uni.onAppThemeChange((res) => {
			this.isDarkRef.value = res.appTheme === 'dark'
			if (this.darkModeRef.value === 'auto') {
				this.applyTheme(this.currentThemeRef.value, false)
			}
		})
		// #endif
		// #ifdef WEB
		uni.onHostThemeChange((res) => {
			this.isDarkRef.value = res.hostTheme === 'dark'
			if (this.darkModeRef.value === 'auto') {
				this.applyTheme(this.currentThemeRef.value, false)
			}
		})
		// 页面跳转会新建 uni-page-body，观察 DOM 把类与变量补上
		if (typeof document !== 'undefined' && document.body !== null && this.webObserver === null) {
			this.webObserver = new MutationObserver(() => {
				if (document.body === null) return
				// 已打开过的页面（tab 页 / 返回）会让旧 uni-page-body 带着过期主题类重新挂载，
				// 不能只处理未绑定过的节点——凡是 DOM 变动一律重打当前载荷，保证已挂载页面实时跟手。
				// attributes 监听 src：切 tab 时框架原地换 tabBar 图标，需要重新染色；
				// 载荷写入与染色全部幂等，自身写入不会形成回环。
				this.scheduleWebApply()
			})
			this.webObserver.observe(document.body, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: ['src', 'style', 'class'],
			})
		}
		// #endif
		// #ifdef MP
		if (typeof uni.onThemeChange === 'function') {
			uni.onThemeChange((res) => {
				this.isDarkRef.value = res.theme === 'dark'
				if (this.darkModeRef.value === 'auto') {
					this.applyTheme(this.currentThemeRef.value, false)
				}
			})
		}
		// #endif
	}

	/** rAF 节流的 Web 端载荷重打；写入全部幂等，自身写入不形成回环 */
	private webApplyScheduled = false
	private scheduleWebApply() {
		// #ifdef WEB
		if (this.webApplyScheduled) return
		this.webApplyScheduled = true
		requestAnimationFrame(() => {
			this.webApplyScheduled = false
			if (typeof document === 'undefined' || document.body === null) return
			this.applyToWebPageBody()
			this.tintTabBarIcons()
		})
		// #endif
	}

	/** Web 端：把类与内联变量打到 body 与所有 uni-page-body（已验证可行的落点） */
	private applyToWebPageBody() {
		// #ifdef WEB
		if (typeof document === 'undefined' || document.body === null) return
		const payload = this.buildRootPayload()
		const targets: Element[] = [document.body, ...Array.from(document.querySelectorAll('uni-page-body'))]
		targets.forEach((el) => {
			this.applyPayloadToElement(el, payload)
		})
		// #endif
	}

	private applyPayloadToElement(el: Element, payload: RootPayload) {
		// 清掉旧的 xq-theme-* 类；所有写入幂等（值未变不写），
		// 否则 attributes 观察器会把自身写入当成新变动造成空转。
		const wanted = payload.className.split(' ').filter(Boolean)
		const stale = Array.from(el.classList).filter((c) => c.startsWith('xq-theme-') && !wanted.includes(c))
		const missing = wanted.filter((c) => !el.classList.contains(c))
		stale.forEach((c) => el.classList.remove(c))
		missing.forEach((c) => el.classList.add(c))
		// 内联变量：用户自定义色板优先级最高
		const style = (el as HTMLElement).style
		if (style) {
			Object.keys(this.cssVarsRef.value).forEach((key) => {
				if (style.getPropertyValue(key) !== '') style.removeProperty(key)
			})
			Object.entries(this.cssVarsRef.value).forEach(([key, value]) => {
				if (style.getPropertyValue(key) !== value) style.setProperty(key, value)
			})
		}
		if (!el.hasAttribute('data-xq-theme-bound')) el.setAttribute('data-xq-theme-bound', '1')
	}

	/**
	 * 把主题应用到运行时：
	 * 1) 同步响应式 color
	 * 2) 计算 CSS 变量表 → cssVarsRef（供 App 端根节点内联下发）
	 * 3) Web 端注入 documentElement 与 uni-page-body
	 * 4) App 端 uni.setAppTheme 驱动媒体查询
	 * 5) 小程序端刷新原生导航栏
	 * 6) 通知所有已注册的根节点绑定器
	 */
	private applyTheme(theme: XqTheme | null, syncAppTheme: boolean = true) {
		if (!theme) return
		const mode = this.getActiveMode()
		this.isDarkRef.value = mode === 'dark'
		this.syncRuntimeTheme(this.getPaletteForMode(theme, mode))

		const cssVarMap = this.buildCssVarMap(theme, mode)
		this.cssVarsRef.value = cssVarMap
		this.cssTextRef.value = this.varsToCssText(cssVarMap)
		this.flushCssVars(cssVarMap)
		this.updateDocumentMode(mode)
		this.applyToWebPageBody()
		this.syncTabBarStyle(cssVarMap)
		this.syncMpNavigationBar(cssVarMap)
		this.tintTabBarIcons()
		this.syncMpTabBarIcons(cssVarMap)

		// #ifdef APP
		if (syncAppTheme) {
			// 蒸汽模式下，setAppTheme 会同步刷新 @media (prefers-color-scheme) 匹配的样式，
			// 并联动原生导航栏与页面背景色（需项目提供 theme.json）。
			uni.setAppTheme({ theme: this.darkModeRef.value })
		}
		// #endif

		const payload = this.buildRootPayload()
		this.rootBinders.forEach((binder) => {
			try {
				binder(payload)
			} catch (e) {
				if (isDebugMode('error')) console.error('[xq-ui] root binder error', e)
			}
		})
	}

	/**
	 * Web 端 tabBar 图标染色。图标是烤色 PNG（选中蓝色/未选中灰色都烧死在图里），
	 * CSS 无法换色；这里把原始 src 当 alpha 遮罩（mask-image），
	 * img 内容替换成透明占位图，再用 background-color 把主题色填进轮廓。
	 * 选中图标（*-active 命名约定）染主色，未选中染次要文字色。
	 * 依赖 :deep(.uni-tabbar__icon img) 的 100% 尺寸规则（theme/index.scss WEB 段）。
	 * 写入全部幂等（dataset 记录已染色键），不会与 attributes 观察器形成回环。
	 */
	private tintTabBarIcons() {
		// #ifdef WEB
		if (typeof document === 'undefined') return
		const vars = this.cssVarsRef.value || {}
		const varOf = (name: string, fallback: string): string => {
			const v = vars[name]
			return typeof v === 'string' && v.trim() !== '' ? v.trim() : fallback
		}
		const primary = varOf('--xq-color-primary', '#4080ff')
		const tips = varOf('--xq-text-color-tips', '#909399')
		const imgs = document.querySelectorAll<HTMLImageElement>('.uni-tabbar__icon img')
		imgs.forEach((img) => {
			const current = img.getAttribute('src') || ''
			// 框架切 tab 时会原地换 src，真实路径优先于缓存的原始路径
			const origin = current && current !== TABBAR_ICON_PLACEHOLDER ? current : img.dataset.xqIconSrc || ''
			if (!origin || origin.startsWith('data:')) return
			const color = origin.includes('-active') ? primary : tips
			const key = color + '|' + origin
			const done = img.dataset.xqIconTint === key && current === TABBAR_ICON_PLACEHOLDER
			img.dataset.xqIconSrc = origin
			img.dataset.xqIconTint = key
			if (done) return
			const s = img.style
			const mask = 'url("' + origin + '")'
			s.setProperty('-webkit-mask-image', mask)
			s.setProperty('mask-image', mask)
			s.setProperty('-webkit-mask-repeat', 'no-repeat')
			s.setProperty('mask-repeat', 'no-repeat')
			s.setProperty('-webkit-mask-position', 'center')
			s.setProperty('mask-position', 'center')
			s.setProperty('-webkit-mask-size', 'contain')
			s.setProperty('mask-size', 'contain')
			s.backgroundColor = color
			if (current !== TABBAR_ICON_PLACEHOLDER) img.src = TABBAR_ICON_PLACEHOLDER
		})
		// #endif
	}

	/**
	 * 原生 tabBar 不吃页面 CSS 变量（配色来自 pages.json 静态配置），
	 * 主题/暗黑切换时用 setTabBarStyle 实时刷新。
	 * 取色优先运行时变量表；无 tabBar（页面未注册）时 API 会失败，静默忽略。
	 */
	private syncTabBarStyle(cssVarMap: Record<string, string>) {
		const varOf = (name: string, fallback: string): string => {
			const v = cssVarMap[name]
			return typeof v === 'string' && v.trim() !== '' ? v.trim() : fallback
		}
		try {
			uni.setTabBarStyle({
				color: varOf('--xq-text-color-tips', '#909399'),
				selectedColor: varOf('--xq-color-primary', '#4080ff'),
				backgroundColor: varOf('--xq-bg-color-white', '#ffffff'),
				borderStyle: this.isInDarkMode() ? 'white' : 'black',
				fail: () => {},
			})
		} catch (e) {
			// 无 tabBar 的工程静默跳过
		}
	}

	/**
	 * 微信小程序端：原生 tabBar 图标随主题染色（烤色 PNG 无法用 CSS 换色）。
	 * 清单由业务 registerTabBarIcons 注册，未注册时模块内部自动跳过；
	 * 启动早期 tabBar 未挂载导致换图失败时做短退避重试。
	 */
	private syncMpTabBarIcons(cssVarMap: Record<string, string>) {
		// #ifdef MP-WEIXIN
		const varOf = (name: string, fallback: string): string => {
			const v = cssVarMap[name]
			return typeof v === 'string' && v.trim() !== '' ? v.trim() : fallback
		}
		void syncTabBarIcons(
			varOf('--xq-color-primary', '#4080ff'),
			varOf('--xq-text-color-tips', '#909399'),
			[600, 1500, 3000],
		)
		// #endif
	}

	/**
	 * 小程序端原生导航栏刷新。pages.json 用 @navBgColor 等引用 theme.json，
	 * 而主题/暗黑切换后 wxss 里的变量不会联动原生组件，
	 * 与 syncTabBarStyle 同理用 setNavigationBarColor 实时对齐。
	 */
	private syncMpNavigationBar(cssVarMap: Record<string, string>) {
		// #ifdef MP
		const varOf = (name: string, fallback: string): string => {
			const v = cssVarMap[name]
			return typeof v === 'string' && v.trim() !== '' ? v.trim() : fallback
		}
		const dark = this.isInDarkMode()
		try {
			uni.setNavigationBarColor({
				frontColor: dark ? '#ffffff' : '#000000',
				backgroundColor: varOf('--xq-bg-color-white', dark ? '#1f2937' : '#ffffff'),
				fail: () => {},
			})
		} catch (e) {
			// 无原生导航栏的页面静默跳过
		}
		// #endif
	}
}

// 单例
export const configProvider = new ConfigProvider()
export default configProvider
