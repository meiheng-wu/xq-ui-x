/**
 * 图标注册表：外部图标（SVG / 字体包）运行时接入 xq-icon。
 *
 * 注册后 `<xq-icon name="xxx" />` 直接按名渲染，两类来源：
 * - registerSvgIcons：注册 SVG 源码（iconfont.cn 下载的 SVG / symbol 均可）。
 *   非 Web 平台不支持内联 <svg>，这里把 SVG 转成 Data URL 交给 image 渲染，
 *   并在运行时重写填充色，使 color / type / 暗黑模式对 SVG 生效。
 * - registerIconFont：字体包整体接入（iconfont.cn「Font class」产物），
 *   传字体文件地址 + 码点表，自动注入 @font-face，字体族名由库统一管理。
 *
 * 解析入口 resolveIcon 由 codes.ts 组合「SVG / 字体包 / 逐个登记的码点 / 内置码点」。
 */
import { color as themeColor } from '../config/color'
import { bytesToBase64, utf8Encode } from '../function/base64'

/** SVG 颜色占位符：注册时替换进 SVG，渲染时再替换为实际色值 */
const COLOR_TOKEN = '__XQ_ICON_COLOR__'

/** 字体包自动生成的字体族名前缀（与 @font-face 的 font-family 同名） */
const AUTO_FONT_FAMILY_PREFIX = 'xq-icon-font-'

/** 默认视为「跟随文字颜色」的填充色（不区分大小写） */
const DEFAULT_CUSTOMIZABLE = ['currentcolor', '#000', '#000000', 'black']

/** SVG 条目：规范化源码 + 是否含可换色占位符 */
export interface XqSvgRecord {
	svg: string
	/** 含颜色占位符时才能被 color / type 重写 */
	customizable: boolean
}

/** SVG 图标注册项 */
export interface XqSvgIcon {
	/** 图标名称，重复注册时覆盖旧值 */
	name: string
	/** SVG 源码：完整的 <svg>…</svg>，或仅 <path d="…" /> 等片段 */
	svg: string
}

/** registerSvgIcons 的可选参数 */
export interface XqRegisterSvgIconsOptions {
	/**
	 * 视为「跟随文字颜色」的填充色（不区分大小写）。命中这些颜色的 SVG 元素
	 * 会被替换为运行时颜色，使 color / type / 暗黑模式生效。
	 * 默认：currentColor、#000、#000000、black
	 */
	customizableColors?: string[]
}

/** 字体包接入参数 */
export interface XqIconFontOptions {
	/**
	 * 字体文件地址（.ttf / .woff）。需放在 static 目录下（或网络地址），
	 * 否则不会被打包进应用。
	 */
	src: string
	/** 码点表：图标名 → unicode。值可带 \u 前缀，也可用 iconfont.cn 的十六进制形式（如 e6f0） */
	codes: Record<string, string>
	/** 字体族名，缺省自动生成（xq-icon-font-序号） */
	fontFamily?: string
	/** 字体格式提示（truetype / woff / woff2 / opentype），缺省按 src 扩展名推断 */
	format?: string
}

/** 已接入的字体包 */
export interface XqIconFontFace {
	fontFamily: string
	src: string
	format: string
}

const svgIcons = new Map<string, XqSvgRecord>()
/**
 * 外部字体图标：图标名 → 记录。字体包（registerIconFont）与逐个登记（registerIcons）
 * 共用这一张表，后登记者覆盖同名图标。
 */
const fontIcons = new Map<string, XqIconRecord>()
const fontFaces: XqIconFontFace[] = []
let autoFontSeq = 0

/** 图标来源类型：内置码点 / 外部字体 / SVG */
export type XqIconKind = 'builtin' | 'font' | 'svg'

/** 解析后的图标渲染信息 */
export interface XqIconRecord {
	kind: XqIconKind
	/** 字体图标：unicode 字符；SVG：规范化后的 SVG 源码 */
	value: string
	/** 字体图标所用字体族名 */
	fontFamily: string
}

// ---------------------------------------------------------------- SVG 规范化

/** 去掉 XML 声明 / doctype / 注释 */
function stripXmlNoise(svg: string): string {
	return svg
		.replace(/<\?xml[\s\S]*?\?>/gi, '')
		.replace(/<!doctype[\s\S]*?>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.trim()
}

/**
 * 规范化 SVG：
 * - 补 xmlns（Data URL 解析需要）
 * - 补 viewBox（image 组件按比例渲染需要；iconfont.cn 导出画布为 1024）
 * - 去掉固定宽高，交给组件的 size 控制
 * - 把可换色填充替换为颜色占位符
 */
function normalizeSvg(raw: string, customizable: string[]): XqSvgRecord {
	const body = stripXmlNoise(raw)
	const isFull = body.toLowerCase().indexOf('<svg') === 0
	let svg = isFull ? body : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${body}</svg>`

	if (svg.toLowerCase().indexOf('xmlns=') === -1) {
		svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"')
	}
	if (svg.toLowerCase().indexOf('viewbox=') === -1) {
		svg = svg.replace(/<svg\b/i, '<svg viewBox="0 0 1024 1024"')
	}
	svg = svg.replace(/\s(width|height)\s*=\s*(["'])[^"']*\2/gi, '')

	const isCustom = (val: string): boolean => customizable.indexOf(val.trim().toLowerCase()) !== -1
	let customizableHit = false

	// fill="currentColor" / stroke="#000" 等属性形式
	svg = svg.replace(/\s(fill|stroke)\s*=\s*(["'])([^"']*)\2/gi, (m: string, attr: string, _q: string, val: string) => {
		if (!isCustom(val)) return m
		customizableHit = true
		return ` ${attr}="${COLOR_TOKEN}"`
	})
	// style="fill:currentColor" 形式
	svg = svg.replace(/style\s*=\s*(["'])([^"']*)\1/gi, (m: string, _q: string, val: string) => {
		const next = val.replace(/(fill|stroke)\s*:\s*([^;}"']+)/gi, (sm: string, prop: string, c: string) => {
			if (!isCustom(c)) return sm
			customizableHit = true
			return `${prop}:${COLOR_TOKEN}`
		})
		return next === val ? m : `style="${next}"`
	})
	// 全文未声明任何填充时 SVG 默认黑色，视为跟随文字颜色
	if (!/\sfill\s*=/i.test(svg) && !/fill\s*:/i.test(svg)) {
		customizableHit = true
		svg = svg.replace(/<svg\b/i, `<svg fill="${COLOR_TOKEN}"`)
	}
	return { svg, customizable: customizableHit }
}

/** 占位符替换为实际色值后编码成 Data URL（UTF-8 → base64） */
function svgToDataUrl(svg: string, colorValue: string): string {
	const colored = svg.split(COLOR_TOKEN).join(colorValue !== '' ? colorValue : '#000000')
	return `data:image/svg+xml;base64,${bytesToBase64(utf8Encode(colored))}`
}

// ---------------------------------------------------------------- 颜色 / 码点

/** 主题色名（primary 等）→ 当前主题（含暗黑）下的具体色值；其它值原样返回 */
export function resolveIconColor(name: string): string {
	const key = name.trim()
	const hit = (themeColor as Record<string, string>)[key]
	if (typeof hit === 'string' && hit !== '') return hit
	return key
}

/** 码点值 → unicode 字符：支持 e6f0 / \ue6f0 / &#xe6f0; / 已是字符 */
export function toUnicode(code: string): string {
	const raw = (code ?? '').trim()
	if (raw === '') return ''
	const hex = raw.match(/^(?:\\u|&#x)([0-9a-f]{1,6});?$/i)
	if (hex !== null) return String.fromCharCode(parseInt(hex[1], 16))
	if (/^[0-9a-f]{1,6}$/i.test(raw)) return String.fromCharCode(parseInt(raw, 16))
	return raw
}

/** 扩展名 → 字体格式名 */
function formatOf(src: string, hint: string): string {
	if (hint !== '') return hint
	const lower = src.toLowerCase().split('?')[0]
	if (lower.endsWith('.woff2')) return 'woff2'
	if (lower.endsWith('.woff')) return 'woff'
	if (lower.endsWith('.otf')) return 'opentype'
	return 'truetype'
}

function buildFontFaceCss(face: XqIconFontFace): string {
	return `@font-face{font-family:"${face.fontFamily}";src:url("${face.src}") format("${face.format}");}`
}

/**
 * 把已接入的字体包写入页面样式（重复调用为全量覆盖，天然幂等）。
 * 无 DOM 的平台（App）为空操作——App 端请用 getIconFontFaceCss() 取样式写入 App.uvue。
 */
function injectFontFaces(): void {
	// #ifdef WEB || MP-WEIXIN || MP-ALIPAY || MP-BAIDU || MP-TOUTIAO || MP-QQ
	const css = getIconFontFaceCss()
	if (css === '') return
	try {
		const doc = typeof document !== 'undefined' ? document : null
		if (doc === null || doc.head === null) return
		let style = doc.getElementById('xq-icon-fonts') as HTMLStyleElement | null
		if (style === null) {
			style = doc.createElement('style') as HTMLStyleElement
			style.id = 'xq-icon-fonts'
			doc.head.appendChild(style)
		}
		style.textContent = css
	} catch (e) {
		// 样式注入失败不影响其余逻辑
	}
	// #endif
}

// ---------------------------------------------------------------- 注册 API

/**
 * 批量注册 SVG 图标。后注册者覆盖同名图标（含字体图标）。
 * @param icons 图标数组，每项含 name 与 svg 源码
 * @param options customizableColors 指定哪些填充色视为「跟随文字颜色」
 */
export function registerSvgIcons(icons: XqSvgIcon[], options?: XqRegisterSvgIconsOptions): void {
	const custom = options && options.customizableColors ? options.customizableColors : DEFAULT_CUSTOMIZABLE
	for (let i = 0; i < icons.length; i++) {
		const item = icons[i]
		if (!item || !item.name || !item.svg) continue
		svgIcons.set(item.name, normalizeSvg(item.svg, custom))
		fontIcons.delete(item.name)
	}
}

/**
 * 接入一个图标字体包（iconfont.cn「Font class」产物）。
 * 后注册者覆盖同名图标（含 SVG 与逐个登记的码点）。
 * @param options 字体文件地址、码点表，可选字体族名
 * @returns 字体族名
 */
export function registerIconFont(options: XqIconFontOptions): string {
	const family = options.fontFamily ? options.fontFamily : `${AUTO_FONT_FAMILY_PREFIX}${++autoFontSeq}`
	fontFaces.push({ fontFamily: family, src: options.src, format: formatOf(options.src, options.format ?? '') })
	const codes = options.codes
	Object.keys(codes).forEach((name: string) => {
		if (name === '') return
		const value = toUnicode(codes[name])
		if (value === '') return
		setFontIcon(name, value, family)
	})
	injectFontFaces()
	return family
}

/**
 * 登记单个字体图标（codes.ts 的 registerIcons 逐项调用）。
 * 后登记者覆盖同名图标。
 */
export function setFontIcon(name: string, unicode: string, fontFamily: string): void {
	if (name === '' || unicode === '') return
	fontIcons.set(name, { kind: 'font', value: unicode, fontFamily })
	svgIcons.delete(name)
}

/** 外部字体图标名（字体包 + 逐个登记） */
export function getFontIconNames(): string[] {
	const names: string[] = []
	fontIcons.forEach((_value: XqIconRecord, key: string) => {
		names.push(key)
	})
	return names
}

// ---------------------------------------------------------------- 查询

/** 已接入的全部字体包（供外部写入样式或排查） */
export function getIconFonts(): XqIconFontFace[] {
	return fontFaces.map((face: XqIconFontFace) => ({ fontFamily: face.fontFamily, src: face.src, format: face.format }))
}

/** 全部字体包的 @font-face 样式。App 端无 DOM，registerIconFont 无法自动注入，需把该样式写入 App.uvue */
export function getIconFontFaceCss(): string {
	return fontFaces.map((face: XqIconFontFace) => buildFontFaceCss(face)).join('')
}

/** 外部字体图标（字体包 / 逐个登记）：图标名 → 记录；未命中返回 null */
export function getFontPackIcon(name: string): XqIconRecord | null {
	const hit = fontIcons.get(name)
	return hit === undefined ? null : hit
}

/** SVG 图标 → 可直接传给 image 的 Data URL；colorValue 为空时占位符回退黑色。未注册返回空串 */
export function getSvgIconDataUrl(name: string, colorValue: string): string {
	const svg = svgIcons.get(name)
	if (svg === undefined) return ''
	return svgToDataUrl(svg.svg, colorValue)
}

/** SVG 图标是否可被 color / type 重写颜色（源码里含跟随文字色的填充） */
export function isSvgIconCustomizable(name: string): boolean {
	const svg = svgIcons.get(name)
	return svg === undefined ? false : svg.customizable
}

/** 名称是否为已注册的 SVG 图标 */
export function hasSvgIcon(name: string): boolean {
	return svgIcons.has(name)
}

/** 全部已注册的 SVG 图标名 */
export function getSvgIconNames(): string[] {
	const names: string[] = []
	svgIcons.forEach((_value: XqSvgRecord, key: string) => {
		names.push(key)
	})
	return names
}

/**
 * 内置码点解析器：由 codes.ts 在模块初始化时设置，避免 registry ↔ codes 循环依赖。
 * 返回 null 表示未收录该名称。
 */
export type BuiltinIconResolver = (name: string) => XqIconRecord | null
let builtinResolver: BuiltinIconResolver | null = null

/** 供 codes.ts 注入「逐个登记的码点 + 内置码点」的解析逻辑 */
export function setBuiltinIconResolver(resolver: BuiltinIconResolver): void {
	builtinResolver = resolver
}

/**
 * 按名称解析图标的渲染信息（xq-icon 的唯一解析入口）。
 * 优先级：SVG > 字体包 > 逐个登记的码点 / 内置码点；未命中返回 null。
 */
export function resolveIcon(name: string): XqIconRecord | null {
	if (name === '') return null
	if (svgIcons.has(name)) return { kind: 'svg', value: name, fontFamily: '' }
	const font = fontIcons.get(name)
	if (font !== undefined) return font
	return builtinResolver !== null ? builtinResolver(name) : null
}

/** 清空全部外部注册（SVG / 字体包 / @font-face），内置码点表不受影响 */
export function resetIconRegistry(): void {
	svgIcons.clear()
	fontIcons.clear()
	fontFaces.length = 0
	autoFontSeq = 0
}
