/**
 * 颜色选择器的颜色解析 / 转换 / 格式化工具。
 *
 * 内部统一用 HSV 表示：
 * - h: 0-360（色相）
 * - s: 0-100（饱和度）
 * - v: 0-100（明度）
 * - a: 0-1（透明度）
 *
 * ```ts
 * const hsv = parseColor('#4080ff')      // { h: 220, s: 75, v: 100, a: 1, hasAlpha: false }
 * formatColor(hsv, 'hex')                // '#4080ff'
 * ```
 */

/** 内部统一的 HSV 颜色状态 */
export interface XqColorHsv {
	h: number
	s: number
	v: number
	a: number
}

/** 写入 v-model 的格式 */
export type XqColorFormat = 'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla' | 'hsv' | 'hsva'

export interface XqColorParsed extends XqColorHsv {
	/** 原始值是否携带 alpha 通道（用于无 color-format 时决定回写格式） */
	hasAlpha: boolean
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

const pad2 = (n: number): string => Math.round(n).toString(16).padStart(2, '0')

/** 解析 "34" / "34%" / "0.8" 形态的数字 */
const parseNum = (raw: string): number => {
	const s = raw.trim()
	if (s.endsWith('%')) return parseFloat(s)
	return parseFloat(s)
}

/** 把 0-1 / 0-100 形态的饱和度类分量归一到 0-100（>1 视为百分比态） */
const norm100 = (v: number): number => (v > 0 && v <= 1 ? v * 100 : v)

/** 把 0-1 / 0-360 形态的色相归一到 0-360 */
const norm360 = (v: number): number => {
	let h = v
	while (h < 0) h += 360
	return h % 360
}

export function clampAlpha(a: number): number {
	return Math.round(clamp(a, 0, 1) * 100) / 100
}

/** RGB(0-255) → HSV */
export function rgbToHsv(r: number, g: number, b: number, a: number = 1): XqColorHsv {
	const rr = r / 255
	const gg = g / 255
	const bb = b / 255
	const max = Math.max(rr, gg, bb)
	const min = Math.min(rr, gg, bb)
	const d = max - min
	let h = 0
	if (d !== 0) {
		if (max === rr) h = ((gg - bb) / d) % 6
		else if (max === gg) h = (bb - rr) / d + 2
		else h = (rr - gg) / d + 4
		h = norm360(h * 60)
	}
	const s = max === 0 ? 0 : (d / max) * 100
	return { h, s, v: max * 100, a: clampAlpha(a) }
}

/** HSV → RGB(0-255) */
export function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
	const hh = norm360(h) / 60
	const ss = clamp(s, 0, 100) / 100
	const vv = clamp(v, 0, 100) / 100
	const c = vv * ss
	const x = c * (1 - Math.abs((hh % 2) - 1))
	const m = vv - c
	let rgb: number[]
	const i = Math.floor(hh) % 6
	if (i === 0) rgb = [c, x, 0]
	else if (i === 1) rgb = [x, c, 0]
	else if (i === 2) rgb = [0, c, x]
	else if (i === 3) rgb = [0, x, c]
	else if (i === 4) rgb = [x, 0, c]
	else rgb = [c, 0, x]
	return {
		r: Math.round((rgb[0] + m) * 255),
		g: Math.round((rgb[1] + m) * 255),
		b: Math.round((rgb[2] + m) * 255),
	}
}

/** HSV → HSL（s/l 为 0-100） */
export function hsvToHsl(h: number, s: number, v: number): { h: number; s: number; l: number } {
	const ss = clamp(s, 0, 100) / 100
	const vv = clamp(v, 0, 100) / 100
	const l = vv * (1 - ss / 2)
	const sl = l === 0 || l === 1 ? 0 : ((vv - l) / Math.min(l, 1 - l)) * 100
	return { h: norm360(h), s: sl, l: l * 100 }
}

/** HSL → HSV（s/l 支持 0-1 与 0-100 两种形态） */
export function hslToHsv(h: number, s: number, l: number): XqColorHsv {
	const ss = clamp(norm100(s), 0, 100) / 100
	const ll = clamp(norm100(l), 0, 100) / 100
	const c = (1 - Math.abs(2 * ll - 1)) * ss
	const hp = norm360(h) / 60
	const x = c * (1 - Math.abs((hp % 2) - 1))
	let rgb: number[]
	const i = Math.floor(hp) % 6
	if (i === 0) rgb = [c, x, 0]
	else if (i === 1) rgb = [x, c, 0]
	else if (i === 2) rgb = [0, c, x]
	else if (i === 3) rgb = [0, x, c]
	else if (i === 4) rgb = [x, 0, c]
	else rgb = [c, 0, x]
	const m = ll - c / 2
	const to255 = (v0: number) => (v0 + m) * 255
	const hsv = rgbToHsv(clamp(to255(rgb[0]), 0, 255), clamp(to255(rgb[1]), 0, 255), clamp(to255(rgb[2]), 0, 255))
	return hsv
}

/** 解析受支持的颜色字符串；不支持时返回 null */
export function parseColor(value: string): XqColorParsed | null {
	if (value == null) return null
	const raw = `${value}`.trim().toLowerCase()
	if (raw === '') return null

	// #rgb / #rgba / #rrggbb / #rrggbbaa
	if (raw.charAt(0) === '#') {
		const hex = raw.slice(1)
		if (hex.length === 3 || hex.length === 4) {
			const r = parseInt(hex.charAt(0) + hex.charAt(0), 16)
			const g = parseInt(hex.charAt(1) + hex.charAt(1), 16)
			const b = parseInt(hex.charAt(2) + hex.charAt(2), 16)
			if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null
			const a = hex.length === 4 ? parseInt(hex.charAt(3) + hex.charAt(3), 16) / 255 : 1
			return { ...rgbToHsv(r, g, b, a), hasAlpha: hex.length === 4 }
		}
		if (hex.length === 6 || hex.length === 8) {
			const r = parseInt(hex.slice(0, 2), 16)
			const g = parseInt(hex.slice(2, 4), 16)
			const b = parseInt(hex.slice(4, 6), 16)
			if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null
			const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
			return { ...rgbToHsv(r, g, b, a), hasAlpha: hex.length === 8 }
		}
		return null
	}

	// rgb() / rgba() / hsl() / hsla() / hsv() / hsva()
	const m = /^(rgb|rgba|hsl|hsla|hsv|hsva)\(([^)]*)\)$/.exec(raw.replace(/\s+/g, ''))
	if (m) {
		const kind = m[1]
		const parts = m[2].split(',')
		if (parts.length < 3) return null
		const nums = parts.slice(0, 3).map(parseNum)
		if (nums.some((n) => Number.isNaN(n))) return null
		const a = parts.length > 3 ? clampAlpha(parseNum(parts[3])) : 1
		if (Number.isNaN(a)) return null
		const hasAlpha = parts.length > 3
		if (kind === 'rgb' || kind === 'rgba') {
			return { ...rgbToHsv(nums[0], nums[1], nums[2], a), hasAlpha }
		}
		if (kind === 'hsl' || kind === 'hsla') {
			const hsv = hslToHsv(nums[0], nums[1], nums[2])
			return { ...hsv, a, hasAlpha }
		}
		// hsv / hsva：饱和度明度归一到 0-100
		return { h: norm360(nums[0]), s: clamp(norm100(nums[1]), 0, 100), v: clamp(norm100(nums[2]), 0, 100), a, hasAlpha }
	}
	return null
}

/** 判断字符串是否为受支持的颜色格式 */
export function isColorString(value: string): boolean {
	return parseColor(value) !== null
}

/** HSV → hex 字符串；withAlpha 时输出 8 位 #rrggbbaa */
export function formatHex(h: number, s: number, v: number, withAlpha: boolean = false, a: number = 1): string {
	const { r, g, b } = hsvToRgb(h, s, v)
	const base = `#${pad2(r)}${pad2(g)}${pad2(b)}`
	if (!withAlpha) return base
	return `${base}${pad2(clamp(a, 0, 1) * 255)}`
}

/** 按目标格式输出颜色字符串 */
export function formatColor(hsv: XqColorHsv, format: XqColorFormat): string {
	const { h, s, v, a } = hsv
	const rgb = hsvToRgb(h, s, v)
	const hsl = hsvToHsl(h, s, v)
	const aOut = clampAlpha(a)
	switch (format) {
		case 'hex':
			return formatHex(h, s, v)
		case 'hexa':
			return formatHex(h, s, v, true, a)
		case 'rgb':
			return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
		case 'rgba':
			return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${aOut})`
		case 'hsl':
			return `hsl(${Math.round(norm360(h))}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`
		case 'hsla':
			return `hsla(${Math.round(norm360(h))}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%, ${aOut})`
		case 'hsv':
			return `hsv(${Math.round(norm360(h))}, ${Math.round(s)}%, ${Math.round(v)}%)`
		case 'hsva':
			return `hsva(${Math.round(norm360(h))}, ${Math.round(s)}%, ${Math.round(v)}%, ${aOut})`
	}
}

/** 未显式传 color-format 时按原始值形态回写：带 alpha 走 hexa/rgba，否则 hex/rgb */
export function formatAuto(hsv: XqColorHsv, hasAlpha: boolean): string {
	if (hasAlpha) return formatColor(hsv, 'rgba')
	return formatColor(hsv, 'hex')
}
