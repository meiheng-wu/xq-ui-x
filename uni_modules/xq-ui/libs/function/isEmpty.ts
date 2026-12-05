/** 是否为空值：null / undefined / 空字符串 / 空数组 / 无字段的普通对象 */
export function isEmpty(value: unknown): boolean {
	if (value === null || value === undefined || value === '') {
		return true
	}
	if (Array.isArray(value)) {
		return value.length === 0
	}
	if (typeof value === 'object') {
		return Object.keys(value as object).length === 0
	}
	return false
}

export default isEmpty
