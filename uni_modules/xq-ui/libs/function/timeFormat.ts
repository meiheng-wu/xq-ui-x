import { parseDate } from './parseDate'

function pad(number: number): string {
	return number < 10 ? `0${number}` : String(number)
}

/**
 * 时间格式化，不依赖 dayjs。
 *
 * 兼容两种占位符风格（自动识别，按 `yyyy` / `YYYY` 判断）：
 *   - 经典风格（含 `yyyy`）：`yyyy-mm-dd hh:MM:ss`，其中 `mm`=月份、`MM`=分钟、`hh`=时
 *   - 常见风格（含 `YYYY`）：`YYYY-MM-DD HH:mm:ss`，其中 `MM`=月份、`mm`=分钟、`HH`=时
 *
 * 两种风格里 `ss` 都表示秒。
 *
 * @example timeFormat(Date.now(), 'yyyy-mm-dd hh:MM:ss')
 * @example timeFormat(Date.now(), 'YYYY-MM-DD HH:mm:ss')
 */
export function timeFormat(
	date: Date | number | string | null | undefined,
	format: string = 'yyyy-mm-dd hh:MM:ss',
): string {
	if (date === null || date === undefined || date === '') {
		return ''
	}
	const parsed = parseDate(date)
	if (Number.isNaN(parsed.getTime())) {
		return ''
	}
	const isUpperStyle = format.indexOf('YYYY') !== -1 || format.indexOf('yyyy') === -1
	const year = String(parsed.getFullYear())
	const month = pad(parsed.getMonth() + 1)
	const day = pad(parsed.getDate())
	const hour = pad(parsed.getHours())
	const minute = pad(parsed.getMinutes())
	const second = pad(parsed.getSeconds())

	if (isUpperStyle) {
		return format
			.replace(/YYYY/g, year)
			.replace(/MM/g, month)
			.replace(/DD/g, day)
			.replace(/HH/g, hour)
			.replace(/mm/g, minute)
			.replace(/ss/g, second)
	}
	return format
		.replace(/yyyy/g, year)
		.replace(/mm/g, month)
		.replace(/dd/g, day)
		.replace(/hh/g, hour)
		.replace(/MM/g, minute)
		.replace(/ss/g, second)
}

/** 别名 */
export const formatDate = timeFormat

export default timeFormat
