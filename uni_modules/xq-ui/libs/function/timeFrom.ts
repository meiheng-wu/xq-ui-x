/**
 * "多久之前"格式化。
 * @example timeFrom('2020-01-01')  → "6年前"
 * 文案默认取内置语言包（随 setLocale 切换），也可通过 `labels` 覆盖。
 */
import { parseDate } from './parseDate'
import { t } from '../hooks/useLocale'

/** 相对时间文案表 */
export interface XqTimeFromLabels {
	/** 刚刚 */
	justNow: string
	/** `{n}分钟前` */
	minutesAgo: string
	/** `{n}小时前` */
	hoursAgo: string
	/** 昨天 */
	yesterday: string
	/** `{n}天前` */
	daysAgo: string
	/** `{n}个月前` */
	monthsAgo: string
	/** `{n}年前` */
	yearsAgo: string
}

const fill = (tpl: string, n: number): string => tpl.split('{n}').join(String(n))

export function timeFrom(
	dateTime: Date | number | string | null | undefined,
	format: string = 'yyyy-mm-dd',
	labels?: Partial<XqTimeFromLabels>,
): string {
	if (dateTime === null || dateTime === undefined || dateTime === '') {
		return ''
	}
	const parsed = parseDate(dateTime)
	if (Number.isNaN(parsed.getTime())) {
		return ''
	}
	const L = (key: keyof XqTimeFromLabels): string => labels?.[key] ?? t(`xqTimeFrom.${key}`)
	const now = new Date()
	const diff = now.getTime() - parsed.getTime()
	const minute = 60 * 1000
	const hour = 60 * minute
	const day = 24 * hour
	const month = day * 30
	const year = month * 12
	if (diff < minute) return L('justNow')
	if (diff < hour) return fill(L('minutesAgo'), Math.floor(diff / minute))
	if (diff < day && now.getDate() === parsed.getDate()) return fill(L('hoursAgo'), Math.floor(diff / hour))
	if (diff < day) return L('yesterday')
	if (diff < month) return fill(L('daysAgo'), Math.floor(diff / day))
	if (diff < year) return fill(L('monthsAgo'), Math.floor(diff / month))
	return fill(L('yearsAgo'), Math.floor(diff / year))
}

export default timeFrom
