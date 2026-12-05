/**
 * 样式对象 / 字符串互转。
 */
import { trim } from './trim'

/** 驼峰 → 短横线 */
export function kebabCase(word: string): string {
	return word
		.replace(/[A-Z]/g, (match) => `-${match}`)
		.toLowerCase()
}

/**
 * 对象转字符串，或字符串转对象。
 * @param customStyle 目标
 * @param target object | string
 */
export function addStyle(
	customStyle: Record<string, string> | string,
	target: 'object' | 'string' = 'object',
): Record<string, string> | string {
	if (!customStyle) return target === 'string' ? '' : {}
	if (typeof customStyle === 'object' && target === 'object') return customStyle
	if (target === 'string' && typeof customStyle === 'string') return customStyle

	// 字符串转对象
	if (target === 'object') {
		const style: Record<string, string> = {}
		trim(customStyle as string)
			.split(';')
			.forEach((item) => {
				if (!item) return
				const parts = item.split(':')
				if (parts.length >= 2) {
					style[trim(parts[0])] = trim(parts.slice(1).join(':'))
				}
			})
		return style
	}

	// 对象转字符串
	let result = ''
	Object.keys(customStyle as Record<string, string>).forEach((key) => {
		if (Object.prototype.hasOwnProperty.call(customStyle, key)) {
			result += `${kebabCase(key)}:${(customStyle as Record<string, string>)[key]};`
		}
	})
	return trim(result)
}

/**
 * 将外部传入的样式格式化为可读的 CSS 样式字符串。
 * 支持多参数：每个参数可以是 object 或 string，后面的参数优先级更高。
 */
export function toStyle(...styles: Array<Record<string, unknown> | string | null | undefined>): string {
	const map = new Map<string, string>()

	const processString = (str: string) => {
		if (!str) return
		str.split(';').forEach((raw) => {
			const part = raw.trim()
			if (!part) return
			const idx = part.indexOf(':')
			if (idx === -1) return
			const key = trim(part.slice(0, idx))
			const val = trim(part.slice(idx + 1))
			if (key === '' || val === '') return
			map.set(kebabCase(key), val)
		})
	}

	const processObject = (obj: Record<string, unknown>) => {
		if (!obj) return
		Object.keys(obj).forEach((key) => {
			const val = obj[key]
			if (val == null || val === '') return
			map.set(kebabCase(key), String(val))
		})
	}

	for (const item of styles) {
		if (item == null || item === '') continue
		if (typeof item === 'string') {
			processString(item)
		} else if (Array.isArray(item)) {
			item.forEach((el) => {
				if (typeof el === 'string') processString(el)
				else if (el && typeof el === 'object') processObject(el as Record<string, unknown>)
			})
		} else if (typeof item === 'object') {
			processObject(item as Record<string, unknown>)
		}
	}

	if (map.size === 0) return ''
	const result = Array.from(map.entries())
		.map(([k, v]) => `${k}:${v}`)
		.join(';')
	return result ? (result.endsWith(';') ? result : `${result};`) : ''
}

export default { addStyle, toStyle, kebabCase }
