/**
 * 获取节点信息（封装 uni.createSelectorQuery）。
 *
 * ```ts
 * const rect = await getRect('#box', instance)
 * rect?.width
 * const all = await getRect('.item', instance, true)
 * ```
 */
import type { XqRect } from '../../types/global'

interface QueryInstance {
	select: (s: string) => QueryNode
	selectAll: (s: string) => QueryNode
	in: (component: unknown) => QueryInstance
	exec: () => void
}
interface QueryNode {
	boundingClientRect: (cb: (r: XqRect | XqRect[]) => void) => QueryInstance
}

export function getRect(
	selector: string,
	instance?: unknown,
	all: boolean = false,
): Promise<XqRect | XqRect[] | null> {
	return new Promise((resolve) => {
		const proxy = instance ? ((instance as { proxy?: unknown }).proxy ?? instance) : null
		let query = uni.createSelectorQuery() as unknown as QueryInstance
		if (proxy) query = query.in(proxy)
		const node = all ? query.selectAll(selector) : query.select(selector)
		node.boundingClientRect((res) => {
			resolve(res as XqRect | XqRect[])
		}).exec()
	})
}

export default getRect
