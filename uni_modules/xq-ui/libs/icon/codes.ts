/**
 * 内置图标码点表：图标名 → unicode 字符。
 * 字体来源：Material Symbols Rounded（Apache License 2.0）可变字体，
 * 经 fonttools 实例化（FILL=0 / wght=400 / GRAD=0 / opsz=24）与子集裁剪后内置于组件库，
 * 共 250 个图标，字体族名为 xq-iconfont，注册见 theme/index.scss@font-face。
 *
 * 外部扩展（实现见 registry.ts，本文件转出）：
 * - registerSvgIcons：注册 SVG 源码（iconfont.cn 下载的 SVG），运行时可换色
 * - registerIconFont：整包接入图标字体（字体文件 + 码点表），自动生成 @font-face
 * - registerIcons：逐个登记字体码点
 * 注册后 xq-icon 及所有带 icon 属性的组件按 name 直接渲染。
 */
import {
	setFontIcon, setBuiltinIconResolver, resolveIcon, getSvgIconNames, getFontIconNames, resetIconRegistry,
	type XqIconRecord,
} from './registry'

export const ICON_FONT_FAMILY = 'xq-iconfont'

export const iconCodes = {
	// —— 基础常用（原有 116 个，码点不变）——
	'home': '\ue9b2',
	'search': '\uef7a',
	'setting': '\ue8b8',
	'phone': '\uf0d4',
	'heart': '\ue87e',
	'star': '\uf09a',
	'user': '\uf0d3',
	'team': '\uea21',
	'bell': '\ue7f5',
	'message': '\ue0c9',
	'mail': '\ue159',
	'cart': '\ue8cc',
	'order': '\uef6e',
	'coupon': '\uf05b',
	'wallet': '\ue850',
	'map': '\ue55b',
	'location': '\uf1db',
	'camera': '\ue412',
	'image': '\ue3f4',
	'video': '\ue04b',
	'music': '\ue405',
	'play': '\ue037',
	'pause': '\ue034',
	'arrow-left': '\ue5c4',
	'arrow-right': '\ue5c8',
	'arrow-up': '\ue5d8',
	'arrow-down': '\ue5db',
	'chevron-left': '\ue5cb',
	'chevron-right': '\ue5cc',
	'expand-more': '\ue5cf',
	'expand-less': '\ue5ce',
	'check': '\ue668',
	'close': '\ue5cd',
	'plus': '\ue145',
	'minus': '\ue15b',
	'menu': '\ue5d2',
	'more-h': '\ue5d3',
	'more-v': '\ue5d4',
	'refresh': '\ue5d5',
	'share': '\ue80d',
	'download': '\uf090',
	'upload': '\uf09b',
	'edit': '\uf097',
	'delete': '\ue92e',
	'eye': '\ue8f4',
	'eye-off': '\ue8f5',
	'lock': '\ue899',
	'unlock': '\ue898',
	'calendar': '\uebcc',
	'clock': '\uefd6',
	'filter': '\uef4f',
	'sort': '\ue164',
	'list': '\ue896',
	'grid': '\ue9b0',
	'dashboard': '\ue871',
	'chart-bar': '\ue26b',
	'trend-up': '\ue8e5',
	'chart-pie': '\uf0da',
	'laptop': '\ue320',
	'mobile': '\ue7ba',
	'desktop': '\ue30c',
	'folder': '\ue2c7',
	'file': '\ue873',
	'attach': '\ue226',
	'print': '\ue8ad',
	'wifi': '\ue63e',
	'bluetooth': '\ue1a7',
	'battery': '\ue1a5',
	'cloud': '\uf15c',
	'qrcode': '\ue00a',
	'scan': '\ue5fa',
	'gift': '\ue8f6',
	'medal': '\ue7af',
	'tag': '\ue893',
	'rocket': '\ueb9b',
	'bulb': '\ue90f',
	'shield': '\ue9e0',
	'warning': '\uf083',
	'error': '\uf8b6',
	'info': '\ue88e',
	'check-circle': '\uf0be',
	'close-circle': '\ue888',
	'help': '\ue8fd',
	'add-circle': '\ue990',
	'remove-circle': '\uf08f',
	'send': '\ue163',
	'inbox': '\ue156',
	'logout': '\ue9ba',
	'login': '\uea77',
	'key': '\ue73c',
	'fingerprint': '\ue90d',
	'security': '\ue32a',
	'thumb-up': '\uf577',
	'thumb-down': '\uf578',
	'bookmark': '\ue8e7',
	'flag': '\uf0c6',
	'language': '\uea07',
	'translate': '\ue8e2',
	'dark-mode': '\ue51c',
	'light-mode': '\ue518',
	'palette': '\ue40a',
	'brush': '\ue3ae',
	'crop': '\ue3be',
	'zoom-in': '\ue8ff',
	'zoom-out': '\ue900',
	'fullscreen': '\ue5d0',
	'volume-up': '\ue050',
	'volume-off': '\ue04f',
	'mic': '\ue31d',
	'headset': '\uf01f',
	'watch': '\ue334',
	'keyboard': '\ue312',
	'mouse': '\ue323',
	'tv': '\ue63b',
	'loading': '\ue9d0',
	'refresh-loading': '\ue863',
	// —— 表单选择（新增 6 个）——
	'checkbox': '\ue9de',
	'checkbox-outline': '\ue835',
	'checkbox-indeterminate': '\ue909',
	'radio-checked': '\ue837',
	'radio-unchecked': '\ue836',
	'star-half': '\ue839',
	// —— 操作（新增 10 个）——
	'copy': '\ue14d',
	'save': '\ue161',
	'undo': '\ue166',
	'redo': '\ue15a',
	'sync': '\ue627',
	'restore': '\ue8b3',
	'cloud-download': '\ue2c0',
	'cloud-upload': '\ue2c3',
	'link': '\ue250',
	'link-off': '\ue16f',
	// —— 导航（新增 8 个）——
	'first-page': '\ue5dc',
	'last-page': '\ue5dd',
	'double-arrow-left': '\ueac3',
	'double-arrow-right': '\ueac9',
	'double-arrow-up': '\ueacf',
	'double-arrow-down': '\uead0',
	'open-in-new': '\ue89e',
	'fullscreen-exit': '\ue5d1',
	// —— 状态反馈（新增 8 个）——
	'done': '\ue876',
	'done-all': '\ue877',
	'task-alt': '\ue2e6',
	'verified': '\uef76',
	'report': '\uf052',
	'bug-report': '\ue868',
	'block': '\uf08c',
	'notifications-active': '\ue7f7',
	// —— 沟通（新增 7 个）——
	'question-answer': '\ue8af',
	'contacts': '\ue0ba',
	'call-end': '\uf0bc',
	'phone-in-talk': '\ue61d',
	'dialpad': '\ue0bc',
	'campaign': '\uef49',
	'archive': '\ue149',
	// —— 媒体（新增 8 个）——
	'skip-next': '\ue044',
	'skip-previous': '\ue045',
	'replay': '\ue042',
	'shuffle': '\ue043',
	'volume-down': '\ue04d',
	'mic-off': '\ue02b',
	'movie': '\ue404',
	'photo-library': '\ue413',
	// —— 电商金融（新增 7 个）——
	'shopping-bag': '\uf1cc',
	'shopping-basket': '\ue8cb',
	'storefront': '\uea12',
	'local-mall': '\ue54c',
	'payment': '\ue8a1',
	'account-balance': '\ue84f',
	'local-shipping': '\ue558',
	// —— 地点出行（新增 12 个）——
	'my-location': '\ue55c',
	'navigation': '\ue55d',
	'explore': '\ue87a',
	'pin-drop': '\ue55e',
	'directions': '\ue52e',
	'directions-car': '\ueff7',
	'directions-bus': '\ueff6',
	'train': '\ue570',
	'flight': '\ue539',
	'restaurant': '\ue56c',
	'local-cafe': '\ueb44',
	'local-hospital': '\ue548',
	// —— 图表数据（新增 8 个）——
	'analytics': '\uef3e',
	'insights': '\uf092',
	'assessment': '\uf0cc',
	'query-stats': '\ue4fc',
	'show-chart': '\ue6e1',
	'leaderboard': '\uf20c',
	'donut-large': '\ue917',
	'bubble-chart': '\ue6dd',
	// —— 文件（新增 5 个）——
	'folder-open': '\ue2c8',
	'folder-shared': '\ue2c9',
	'assignment': '\ue85d',
	'fact-check': '\uf0c5',
	'checklist': '\ue6b1',
	// —— 时间（新增 4 个）——
	'today': '\ue8df',
	'event': '\ue878',
	'date-range': '\ue916',
	'timer': '\ue425',
	// —— 文本编辑（新增 10 个）——
	'format-bold': '\ue238',
	'format-italic': '\ue23f',
	'format-underlined': '\ue249',
	'strikethrough-s': '\ue257',
	'format-align-left': '\ue236',
	'format-align-center': '\ue234',
	'format-align-right': '\ue237',
	'format-list-bulleted': '\ue241',
	'format-list-numbered': '\ue242',
	'format-quote': '\ue244',
	// —— 开发（新增 4 个）——
	'code': '\ue86f',
	'terminal': '\ueb8e',
	'data-object': '\uead3',
	'api': '\uf1b7',
	// —— 表情反馈（新增 5 个）——
	'sentiment-satisfied': '\ue813',
	'sentiment-dissatisfied': '\ue811',
	'mood': '\uea22',
	'emoji-events': '\uea23',
	'celebration': '\uea65',
	// —— 用户权限（新增 7 个）——
	'person-add': '\uea4d',
	'person-remove': '\uef66',
	'person-search': '\uf106',
	'manage-accounts': '\uf02e',
	'how-to-reg': '\ue174',
	'admin-panel-settings': '\uef3d',
	'badge': '\uea67',
	// —— 安全（新增 4 个）——
	'privacy-tip': '\uf0dc',
	'policy': '\uea17',
	'password': '\uf042',
	'health-and-safety': '\ue1d5',
	// —— 通用（新增 8 个）——
	'apps': '\ue5c3',
	'widgets': '\ue1bd',
	'auto-awesome': '\ue65f',
	'tips-and-updates': '\ue79a',
	'public': '\ue80b',
	'travel-explore': '\ue2db',
	'manage-search': '\uf02f',
	'smart-toy': '\uf06c',
	// —— 时间（新增 3 个）——
	'alarm': '\ue855',
	'event-available': '\ue614',
	'hourglass-empty': '\ue88b',
	// —— 文件（新增 3 个）——
	'article': '\uef42',
	'topic': '\uf1c8',
	'rule': '\uf1c2',
	// —— 图表数据（新增 2 个）——
	'equalizer': '\ue01d',
	'table-chart': '\ue265',
	// —— 电商金融（新增 3 个）——
	'inventory': '\ue179',
	'loyalty': '\ue89a',
	'payments': '\uef63',
	// —— 沟通（新增 2 个）——
	'reply': '\ue15e',
	'forward': '\uf57a',
} as const

export type XqIconName = keyof typeof iconCodes

/** 内置图标名清单（不含运行时注册的外部图标，动态清单用 getAllIconNames） */
export const iconNames: XqIconName[] = Object.keys(iconCodes) as XqIconName[]

/** 外部图标注册项：unicode 必填；fontFamily 缺省回退 options.fontFamily 或内置字体 */
export interface XqIconRegistration {
	/** 图标名称，重复注册时覆盖旧值 */
	name: string
	/** 图标对应的 unicode 字符，如 '\ue601' */
	unicode: string
	/** 该图标使用的字体族名（第三方 iconfont 名），缺省用 options.fontFamily */
	fontFamily?: string
}

/** registerIcons 的可选参数 */
export interface XqRegisterIconsOptions {
	/** 批量注册图标的默认字体族名，单项 fontFamily 优先 */
	fontFamily?: string
}

/**
 * 批量登记外部字体码点。后登记者覆盖同名图标；未指定字体族时回退内置字体。
 * 整包接入 iconfont 字体用 registerIconFont，SVG 用 registerSvgIcons。
 * @param icons 图标数组，每项含 name / unicode，可选 fontFamily
 * @param options 可传统一 fontFamily（如自定义 iconfont 字体族名）
 */
export function registerIcons(icons: XqIconRegistration[], options?: XqRegisterIconsOptions): void {
	const family = options && options.fontFamily ? options.fontFamily : ''
	for (let i = 0; i < icons.length; i++) {
		const item = icons[i]
		if (!item || !item.name) continue
		setFontIcon(item.name, item.unicode, item.fontFamily ? item.fontFamily : (family !== '' ? family : ICON_FONT_FAMILY))
	}
}

/** 内置码点解析：registry.resolveIcon 的最后一级回退 */
const resolveBuiltin = (name: string): XqIconRecord | null => {
	const code = (iconCodes as Record<string, string>)[name]
	if (code !== undefined) return { kind: 'builtin', value: code, fontFamily: ICON_FONT_FAMILY }
	return null
}
setBuiltinIconResolver(resolveBuiltin)

/** 按图标名取 unicode 字符：外部注册优先，其次内置码点表，未命中返回原字符串（可直传字符） */
export function getIconCode(name: string): string {
	const r = resolveIcon(name)
	if (r !== null && r.kind !== 'svg') return r.value
	const code = (iconCodes as Record<string, string>)[name]
	return code === undefined ? name : code
}

/** 按图标名取渲染字体族名：外部注册 > 内置 xq-iconfont；未知名称与 SVG 图标返回空串 */
export function getIconFontFamily(name: string): string {
	const r = resolveIcon(name)
	return r !== null ? r.fontFamily : ''
}

/** 全部可用图标名（内置 + 外部注册，注册图标覆盖同名内置时只出现一次） */
export function getAllIconNames(): string[] {
	const names: string[] = iconNames.slice()
	const append = (key: string) => {
		if ((iconCodes as Record<string, string>)[key] === undefined) names.push(key)
	}
	getSvgIconNames().forEach((key: string) => append(key))
	getFontIconNames().forEach((key: string) => append(key))
	return names
}

/** 清空全部外部注册（SVG / 字体包 / 逐个登记的码点），内置码点表不受影响；多用于单测隔离 */
export function resetIcons(): void {
	resetIconRegistry()
}

/**
 * 外部图标统一接入（SVG / 字体包 / 解析入口）。实现见 registry.ts，这里转出以保持
 * `import { ... } from '@/uni_modules/xq-ui'` 的单一入口。
 */
export {
	registerSvgIcons, registerIconFont, resolveIcon, getIconFonts, getIconFontFaceCss,
	getSvgIconDataUrl, isSvgIconCustomizable, getSvgIconNames, resolveIconColor,
	type XqSvgIcon, type XqRegisterSvgIconsOptions, type XqIconFontOptions, type XqIconFontFace,
	type XqIconKind, type XqIconRecord,
} from './registry'

