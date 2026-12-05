import { deepClone } from './deepClone'
import { isPlainObject } from './isPlainObject'

/**
 * 深度合并：source 的同名普通对象字段会递归合并进 target，其它类型直接覆盖。
 * 数组字段会拷贝一份再写入，避免 target 与 source 共享同一个数组引用。
 * 会修改并返回 target。
 */
export function deepMerge<T extends object>(target: T, source: Record<string, unknown> | null | undefined): T {
	if (!isPlainObject(source)) {
		return target
	}
	const bag = target as Record<string, unknown>
	Object.keys(source).forEach((key) => {
		const next = source[key]
		if (isPlainObject(next) && isPlainObject(bag[key])) {
			deepMerge(bag[key] as Record<string, unknown>, next as Record<string, unknown>)
		} else if (next !== undefined) {
			bag[key] = Array.isArray(next) ? deepClone(next) : next
		}
	})
	return target
}

export default deepMerge
