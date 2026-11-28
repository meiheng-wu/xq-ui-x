import { ref } from 'vue'

/** 演示应用语言 */
export type DemoLocale = 'zh-CN' | 'en-US'
/** 底部导航样式 */
export type DemoTabbarMode = 'classic' | 'float'

const LOCALE_KEY = 'xq-demo-locale'
const TABBAR_KEY = 'xq-demo-tabbar'
const PRIMARY_KEY = 'xq-demo-primary'

const messages: Record<DemoLocale, Record<string, string>> = {
	'zh-CN': {
		'tab.components': '组件',
		'tab.utils': '工具',
		'tab.settings': '设置',
		'banner.slogan': '基于 uni-app x 蒸汽模式的 TS 组件库',
		'home.group.basic': '基础组件',
		'home.group.layout': '布局组件',
		'utils.group.composable': '组合式函数',
		'utils.group.function': '工具函数',
		'utils.debounce.desc': '防抖：停止调用后才执行',
		'utils.throttle.desc': '节流：间隔内只执行第一次',
		'utils.deepClone.desc': '深拷贝对象与数组',
		'utils.deepMerge.desc': '深度合并配置对象',
		'utils.isEmpty.desc': '判断空值',
		'utils.isPlainObject.desc': '判断普通对象',
		'utils.formatDate.desc': '日期格式化',
		'utils.addUnit.desc': '给数字补单位',
		'utils.createNamespace.desc': '生成 BEM 类名',
		'utils.resolveThemeColor.desc': '主题色名解析为变量',
		'utils.useToast.desc': '轻提示',
		'utils.useModal.desc': '模态框',
		'utils.useTheme.desc': '主题切换（见设置页）',
		'utils.tryNote': '点击按钮运行示例，结果显示在下方',
		'settings.customTheme': '自定义主题色',
		'settings.customThemeNote': '演示能力：仅 Web 端即时生效，App 端规划中',
		'settings.language': '语言 / Language',
		'settings.languageDesc': '切换演示应用的界面语言',
		'settings.tabbar': '底部导航样式',
		'settings.tabbarDesc': '经典底部或悬浮胶囊，切换立即生效',
		'tabbar.classic': '经典',
		'tabbar.float': '悬浮',
		'theme.section.mode': '主题模式',
		'theme.section.state': '当前状态',
		'theme.section.toggle': '快速切换',
		'theme.state.modeLabel': '主题模式',
		'theme.state.themeLabel': '实际主题',
		'theme.state.cssLabel': 'CSS 变量',
		'theme.mode.auto': '跟随系统',
		'theme.mode.light': '亮色',
		'theme.mode.dark': '暗色',
		'theme.toggle': '切换',
		'common.default': '默认（主题蓝）',
	},
	'en-US': {
		'tab.components': 'Components',
		'tab.utils': 'Utils',
		'tab.settings': 'Settings',
		'banner.slogan': 'TS component library for uni-app x vapor mode',
		'home.group.basic': 'Basic Components',
		'home.group.layout': 'Layout Components',
		'utils.group.composable': 'Composables',
		'utils.group.function': 'Utilities',
		'utils.debounce.desc': 'Debounce: run after calls stop',
		'utils.throttle.desc': 'Throttle: run once per interval',
		'utils.deepClone.desc': 'Deep clone objects and arrays',
		'utils.deepMerge.desc': 'Deep merge config objects',
		'utils.isEmpty.desc': 'Check empty values',
		'utils.isPlainObject.desc': 'Check plain objects',
		'utils.formatDate.desc': 'Format dates',
		'utils.addUnit.desc': 'Add unit to numbers',
		'utils.createNamespace.desc': 'Generate BEM class names',
		'utils.resolveThemeColor.desc': 'Resolve theme color names',
		'utils.useToast.desc': 'Toast',
		'utils.useModal.desc': 'Modal dialog',
		'utils.useTheme.desc': 'Theme switching (see Settings)',
		'utils.tryNote': 'Tap a button to run the demo, result shows below',
		'settings.customTheme': 'Custom primary color',
		'settings.customThemeNote': 'Demo capability: takes effect on Web only for now',
		'settings.language': '语言 / Language',
		'settings.languageDesc': 'Switch the UI language of this demo app',
		'settings.tabbar': 'Tab bar style',
		'settings.tabbarDesc': 'Classic bottom bar or floating pill, applied instantly',
		'tabbar.classic': 'Classic',
		'tabbar.float': 'Floating',
		'theme.section.mode': 'Theme mode',
		'theme.section.state': 'Status',
		'theme.section.toggle': 'Quick toggle',
		'theme.state.modeLabel': 'Mode',
		'theme.state.themeLabel': 'Active theme',
		'theme.state.cssLabel': 'CSS variable',
		'theme.mode.auto': 'Auto',
		'theme.mode.light': 'Light',
		'theme.mode.dark': 'Dark',
		'theme.toggle': 'Toggle',
		'common.default': 'Default (theme blue)',
	},
}

function readStored<T extends string>(key: string, allowed: T[], fallback: T): T {
	const stored = uni.getStorageSync(key)
	if (typeof stored === 'string' && (allowed as string[]).includes(stored)) {
		return stored as T
	}
	return fallback
}

/** 当前语言（响应式） */
const locale = ref<DemoLocale>(readStored<DemoLocale>(LOCALE_KEY, ['zh-CN', 'en-US'], 'zh-CN'))

/** 底部导航样式（响应式） */
const tabbarMode = ref<DemoTabbarMode>(readStored<DemoTabbarMode>(TABBAR_KEY, ['classic', 'float'], 'classic'))

/** 自定义主题色（响应式，空字符串表示跟随主题默认） */
const primaryColor = ref<string>(readStored<string>(PRIMARY_KEY, [], '') as string)

/** 按当前语言取文案，未命中时原样返回 key */
export function t(key: string): string {
	const dict = messages[locale.value]
	return dict[key] !== undefined ? dict[key] : key
}

/** 切换语言并持久化 */
export function setLocale(next: DemoLocale): void {
	locale.value = next
	uni.setStorageSync(LOCALE_KEY, next)
}

/** 切换底部导航样式并持久化 */
export function setTabbarMode(next: DemoTabbarMode): void {
	tabbarMode.value = next
	uni.setStorageSync(TABBAR_KEY, next)
}

/**
 * 应用自定义主题色：Web 端通过给 body / uni-page-body 写内联变量实现，
 * 内联样式的优先级高于主题类与媒体查询。传空字符串恢复默认。
 */
function applyPrimaryColor(color: string): void {
	// #ifdef WEB
	if (document.body === null) {
		return
	}
	const targets: Element[] = [document.body, ...Array.from(document.querySelectorAll('uni-page-body'))]
	targets.forEach((el) => {
		if (color === '') {
			(el as HTMLElement).style.removeProperty('--xq-color-primary')
		} else {
			(el as HTMLElement).style.setProperty('--xq-color-primary', color)
		}
	})
	// #endif
}

/** 切换自定义主题色并持久化 */
export function setPrimaryColor(color: string): void {
	primaryColor.value = color
	uni.setStorageSync(PRIMARY_KEY, color)
	applyPrimaryColor(color)
}

/**
 * 初始化演示偏好：应用已保存的自定义主题色，并监听页面节点变化
 * （页面跳转会新建 uni-page-body，需要补上内联变量）。在首页 onMounted 调用一次。
 */
export function initDemoPrefs(): void {
	applyPrimaryColor(primaryColor.value)
	// #ifdef WEB
	const observer = new MutationObserver(() => {
		if (document.body === null) {
			return
		}
		const pending = document.querySelector('uni-page-body:not([style*="--xq-color-primary"])')
		if (pending !== null) {
			applyPrimaryColor(primaryColor.value)
		}
	})
	observer.observe(document.body, { childList: true, subtree: true })
	// #endif
}

/** 演示偏好入口 */
export function useDemoPrefs() {
	return { locale, tabbarMode, primaryColor, t, setLocale, setTabbarMode, setPrimaryColor }
}

/** 仅取多语言能力 */
export function useDemoLocale() {
	return { locale, t, setLocale }
}
