/**
 * 把 Date | 时间戳 | 日期字符串统一解析成 Date，供 timeFormat / timeFrom 共用。
 *
 * iOS 的 Date 构造器不认 `yyyy-mm-dd hh:MM:ss` 里的 `-`，必须换成 `/`；
 * 只对「日期时间」形态的字符串做替换，纯数字时间戳与带 `T` / `Z` 的 ISO 串原样交给构造器，
 * 避免把本来能正确解析的输入改坏。
 *
 * @returns 解析失败返回 Invalid Date（调用方用 Number.isNaN(getTime()) 判定）
 */
export function parseDate(input: Date | number | string): Date {
	if (input instanceof Date) {
		return new Date(input.getTime())
	}
	if (typeof input === 'number') {
		return new Date(input)
	}
	const text = input.trim()
	if (text === '') {
		return new Date(NaN)
	}
	const isNumeric = /^-?\d+(\.\d+)?$/.test(text)
	if (isNumeric) {
		return new Date(Number(text))
	}
	const isIsoLike = text.indexOf('T') !== -1 || text.indexOf('Z') !== -1
	if (isIsoLike) {
		return new Date(text)
	}
	return new Date(text.replace(/-/g, '/'))
}

export default parseDate
