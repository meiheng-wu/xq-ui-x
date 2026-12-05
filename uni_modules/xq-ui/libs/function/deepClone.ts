import { isPlainObject } from './isPlainObject'

/** 深拷贝：处理普通对象、数组、Date 和基础类型，其它值原样返回 */
export function deepClone<T>(value: T): T {
	if (value === null || typeof value !== 'object') {
		return value
	}
	if (value instanceof Date) {
		return new Date(value.getTime()) as T
	}
	if (Array.isArray(value)) {
		return value.map((item) => deepClone(item)) as T
	}
	if (isPlainObject(value)) {
		const result: Record<string, unknown> = {}
		Object.keys(value).forEach((key) => {
			result[key] = deepClone(value[key])
		})
		return result as T
	}
	return value
}

export default deepClone
