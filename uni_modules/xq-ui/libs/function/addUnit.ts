import { getUnit } from './color'

/**
 * 给数字补单位；字符串原样返回；纯数字字符串也会补单位。
 * @example addUnit(20) → '20px'; addUnit('20px') → '20px'; addUnit(20, 'rpx') → '20rpx'
 */
export function addUnit(value: string | number | null | undefined, unit: string = getUnit()): string {
	if (value === null || value === undefined) {
		return ''
	}
	if (typeof value === 'number') {
		return `${value}${unit}`
	}
	const str = String(value)
	// 已带单位或非数字（如 auto、100%）直接返回
	if (/^-?\d+(\.\d+)?$/.test(str)) {
		return `${str}${unit}`
	}
	return str
}

export default addUnit
