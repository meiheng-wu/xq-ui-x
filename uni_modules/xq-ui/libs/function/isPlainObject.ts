/** 是否为普通对象（字面量对象，排除 null、数组和类实例） */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
	if (value === null || typeof value !== 'object') {
		return false
	}
	const proto = Object.getPrototypeOf(value) as unknown
	return proto === Object.prototype || proto === null
}

export default isPlainObject
