/**
 * 数字 / 文本格式化。
 */
import { t } from '../hooks/useLocale'

/**
 * 数字格式化（千分位、小数位）。
 * @param number 要格式化的数字
 * @param decimals 保留几位小数
 * @param decimalPoint 小数点符号
 * @param thousandsSeparator 千分位符号
 */
export function formatPrice(
	number: number | string,
	decimals: number = 0,
	decimalPoint: string = '.',
	thousandsSeparator: string = ',',
): string {
	const round = (num: number, precision: number): string => {
		const factor = Math.pow(10, precision)
		return (Math.round(num * factor) / factor).toFixed(precision)
	}
	const numStr = String(number).replace(/[^0-9+\-Ee.]/g, '')
	// 剔除后为空说明没有任何数字成分（如 'abc'、''），不当作 0 格式化
	if (numStr === '' || numStr === '-' || numStr === '+') {
		return ''
	}
	const n = Number(numStr)
	if (!isFinite(n)) {
		return ''
	}
	const prec = !isFinite(decimals) ? 0 : Math.abs(decimals)
	const sep = thousandsSeparator ?? ','
	const dec = decimalPoint ?? '.'
	const s = (prec ? round(n, prec) : Math.round(n).toString()).split('.')
	const re = /(-?\d+)(\d{3})/
	while (re.test(s[0])) {
		s[0] = s[0].replace(re, `$1${sep}$2`)
	}
	if ((s[1] || '').length < prec) {
		s[1] = s[1] || ''
		s[1] += '0'.repeat(prec - s[1].length)
	}
	return s.join(dec)
}

/** 姓名脱敏：张三 → 张*，张三丰 → 张*丰 */
export function formatName(name: string): string {
	if (!name) return ''
	if (name.length === 2) return `${name.charAt(0)}*`
	if (name.length > 2) return `${name.charAt(0)}${'*'.repeat(name.length - 2)}${name.charAt(name.length - 1)}`
	return name
}

/** 文件大小格式化 */
export function formatFileSize(bytes: number): string {
	// 负数 / NaN / Infinity 没有合理的「文件大小」含义，统一按 0 处理
	if (!isFinite(bytes) || bytes <= 0) return '0 B'
	const units = ['B', 'KB', 'MB', 'GB', 'TB']
	const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
	return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`
}

/** 数字简写的单位文案（可覆盖，便于业务自定义或未接入 i18n 时使用） */
export interface XqNumberShortUnits {
	/** 万级单位，默认 'w' */
	tenThousand: string
	/** 亿级单位，默认 '亿'（中文）/ 'e'（英文，取内置文案） */
	hundredMillion: string
}

/**
 * 数字简写：12345 → 1.23w。
 * 单位默认取内置文案（随 setLocale 切换），也可传入 `units` 覆盖。
 */
export function formatNumberShort(num: number, units?: Partial<XqNumberShortUnits>): string {
	const u: XqNumberShortUnits = {
		tenThousand: units?.tenThousand ?? t('xqFormat.tenThousand'),
		hundredMillion: units?.hundredMillion ?? t('xqFormat.hundredMillion'),
	}
	if (Math.abs(num) >= 100000000) return `${(num / 100000000).toFixed(1)}${u.hundredMillion}`
	if (Math.abs(num) >= 10000) return `${(num / 10000).toFixed(1)}${u.tenThousand}`
	return String(num)
}

export default { formatPrice, formatName, formatFileSize, formatNumberShort }
