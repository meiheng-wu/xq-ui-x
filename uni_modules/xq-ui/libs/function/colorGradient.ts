/**
 * 颜色渐变与色值转换。
 *
 * ```ts
 * colorGradient('primary', 'error')         // 用于 slider / progress 的渐变背景
 * hexToRgb('#4080ff')                       // { r: 64, g: 128, b: 255 }
 * rgbToHex(64, 128, 255)                    // '#4080ff'
 * colorToRgba('#4080ff', 0.3)               // 'rgba(64,128,255,0.3)'
 * ```
 */
import { color } from '../config/color'
import type { ColorType } from '../../types/global'

function pad2(n: number): string {
	return n.toString(16).padStart(2, '0')
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
	const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim())
	if (!m) return null
	const h = m[1]
	return {
		r: parseInt(h.slice(0, 2), 16),
		g: parseInt(h.slice(2, 4), 16),
		b: parseInt(h.slice(4, 6), 16),
	}
}

export function rgbToHex(r: number, g: number, b: number): string {
	const c = (v: number) => Math.min(255, Math.max(0, Math.round(v)))
	return `#${pad2(c(r))}${pad2(c(g))}${pad2(c(b))}`
}

/** 颜色转 rgba 字符串 */
export function colorToRgba(colorValue: string, alpha: number = 1): string {
	const rgb = hexToRgb(colorValue)
	if (rgb) {
		return `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`
	}
	return colorValue
}

/** 解析任意颜色为主题色板的实际值 */
function resolve(colorValue: string): string {
	const key = colorValue.trim()
	if (Object.prototype.hasOwnProperty.call(color, key)) {
		return (color as Record<string, string>)[key] || colorValue
	}
	return colorValue
}

/**
 * 生成线性渐变 CSS（用于 slider、progress 的渐变色条）。
 * @param primary 起始色（主题色名或色值）
 * @param changeColor 结束色
 */
export function colorGradient(primary: string, changeColor: string): string {
	const start = resolve(primary)
	const end = resolve(changeColor)
	return `linear-gradient(to right, ${start} 0%, ${end} 100%)`
}

/** 混合两个颜色，ratio 为 to 的占比 */
export function mix(from: string, to: string, ratio: number = 0.5): string {
	const a = hexToRgb(resolve(from))
	const b = hexToRgb(resolve(to))
	if (!a || !b) return resolve(to)
	return rgbToHex(a.r * (1 - ratio) + b.r * ratio, a.g * (1 - ratio) + b.g * ratio, a.b * (1 - ratio) + b.b * ratio)
}

/** 取当前主题色板 */
export function getThemeColor(name: ColorType): string {
	return (color as Record<string, string>)[name] || ''
}

export default { hexToRgb, rgbToHex, colorToRgba, colorGradient, mix, getThemeColor }
