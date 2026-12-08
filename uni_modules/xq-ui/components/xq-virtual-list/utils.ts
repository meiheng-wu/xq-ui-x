/**
 * 虚拟长列表核心算法：分组预处理与可视窗口计算。
 *
 * 全部为纯函数，不依赖平台 API，便于单测直接覆盖。
 */

/** 分组元信息：一段相邻且分组值相同的条目 */
export interface XqVirtualListGroupMeta {
	/** 分组字段值（已转字符串） */
	group: string
	/** 该组首条在完整数据源中的下标 */
	startIndex: number
	/** 该组条目数量 */
	count: number
}

/** 可视窗口计算结果 */
export interface XqVirtualListWindow {
	/** 窗口起始下标（含） */
	start: number
	/** 窗口结束下标（不含） */
	end: number
	/** 头部占位高度（窗口前所有条目的总高度，含分组头） */
	headOffset: number
}

/**
 * 按分组字段把条目切成若干段（只归并相邻且相同的值，保持原顺序）。
 * 不传 key 时返回空数组（扁平列表，无分组头）。
 */
export function buildGroups(items: any[], key: string): XqVirtualListGroupMeta[] {
	if (key === '' || items.length === 0) return []
	const groups: XqVirtualListGroupMeta[] = []
	let current: XqVirtualListGroupMeta | null = null
	for (let i = 0; i < items.length; i++) {
		const value = readGroupValue(items[i], key)
		if (current !== null && current.group === value) {
			current.count++
		} else {
			current = { group: value, startIndex: i, count: 1 }
			groups.push(current)
		}
	}
	return groups
}

/** 读取条目的分组值，统一转成字符串；对象等复杂值回落到下标无关的稳定串 */
export function readGroupValue(item: any, key: string): string {
	if (item === null || item === undefined) return ''
	const value = (item as Record<string, unknown>)[key]
	if (value === null || value === undefined) return ''
	if (typeof value === 'string') return value
	if (typeof value === 'number' || typeof value === 'boolean') return String(value)
	try {
		return JSON.stringify(value)
	} catch (e) {
		return ''
	}
}

/** 读取条目的唯一 key；未配置字段或字段缺失时回落到下标 */
export function readItemKey(item: any, key: string, index: number): string {
	if (key !== '' && item !== null && item !== undefined) {
		const value = (item as Record<string, unknown>)[key]
		if (value !== null && value !== undefined && value !== '') return String(value)
	}
	return `__idx_${index}`
}

/**
 * 计算可视窗口：固定行高，O(1) 直接定位。
 * @param total 条目总数
 * @param itemHeight 单行高度（px）
 * @param scrollTop 当前竖向滚动距离
 * @param viewportHeight 可视区高度
 * @param buffer 可视区外上下各多渲染的屏数
 */
export function computeWindow(
	total: number,
	itemHeight: number,
	scrollTop: number,
	viewportHeight: number,
	buffer: number,
): XqVirtualListWindow {
	if (total <= 0) return { start: 0, end: 0, headOffset: 0 }
	const row = itemHeight > 0 ? itemHeight : 1
	const view = viewportHeight > 0 ? viewportHeight : 0
	const pad = view * (buffer > 0 ? buffer : 0)
	const top = Math.max(0, scrollTop - pad)
	const bottom = Math.max(top + view, scrollTop + view + pad)
	// 头部占位向下取整：宁可多渲染一行，也不能露出空白
	const start = Math.min(total > 0 ? total - 1 : 0, Math.max(0, Math.floor(top / row)))
	const end = Math.min(total, Math.max(start + 1, Math.ceil(bottom / row)))
	return { start, end, headOffset: start * row }
}

/**
 * 给定分组元信息与窗口，列出需要渲染的分组头：窗口内含有该组任一条目即渲染。
 * 返回按下标升序、带序号的列表。
 */
export function visibleGroups(
	groups: XqVirtualListGroupMeta[],
	start: number,
	end: number,
): Array<XqVirtualListGroupMeta & { index: number }> {
	const result: Array<XqVirtualListGroupMeta & { index: number }> = []
	for (let i = 0; i < groups.length; i++) {
		const g = groups[i]
		const groupEnd = g.startIndex + g.count
		if (g.startIndex < end && groupEnd > start) result.push({ ...g, index: i })
	}
	return result
}

/** 二分查找：第一个 startIndex >= index 的分组下标；都小于则返回 groups.length */
export function findGroupIndex(groups: XqVirtualListGroupMeta[], index: number): number {
	let lo = 0
	let hi = groups.length
	while (lo < hi) {
		const mid = (lo + hi) >> 1
		if (groups[mid].startIndex <= index) lo = mid + 1
		else hi = mid
	}
	return lo - 1
}

/**
 * 滚动距离 → 条目下标：落在两行之间时取覆盖该位置的那一行。
 * scrollOffset 为负或超出总高时钳制到 [0, total-1]。
 */
export function indexAtScroll(scrollTop: number, itemHeight: number, total: number): number {
	if (total <= 0) return 0
	const row = itemHeight > 0 ? itemHeight : 1
	const idx = Math.floor(Math.max(0, scrollTop) / row)
	return Math.min(total - 1, Math.max(0, idx))
}

/** 条目下标 → 滚动距离（对齐到该行顶部） */
export function scrollAtIndex(index: number, itemHeight: number): number {
	const row = itemHeight > 0 ? itemHeight : 1
	return Math.max(0, index) * row
}

/**
 * 带分组头的布局：第 i 条的顶部偏移 = i * itemHeight + (该条之前出现的组数) * headerHeight。
 * 组头本身占 headerHeight 高度，挂在每组首条之前。
 */
export function layoutOffset(
	index: number,
	groups: XqVirtualListGroupMeta[],
	itemHeight: number,
	headerHeight: number,
): number {
	const row = itemHeight > 0 ? itemHeight : 1
	const head = headerHeight > 0 ? headerHeight : 0
	return index * row + countGroupsBefore(groups, index) * head
}

/** 下标 index 之前（不含）出现了多少个组头 */
export function countGroupsBefore(groups: XqVirtualListGroupMeta[], index: number): number {
	let lo = 0
	let hi = groups.length
	while (lo < hi) {
		const mid = (lo + hi) >> 1
		if (groups[mid].startIndex < index) lo = mid + 1
		else hi = mid
	}
	return lo
}

/** 带分组头的列表总高度 */
export function totalHeightWithGroups(
	total: number,
	groups: XqVirtualListGroupMeta[],
	itemHeight: number,
	headerHeight: number,
): number {
	const row = itemHeight > 0 ? itemHeight : 1
	const head = headerHeight > 0 ? headerHeight : 0
	return total * row + groups.length * head
}

/** 偏移量 → 条目下标：找到顶部偏移 <= offset 的最后一条（二分，O(log n)） */
export function indexAtLayoutOffset(
	offset: number,
	total: number,
	groups: XqVirtualListGroupMeta[],
	itemHeight: number,
	headerHeight: number,
): number {
	if (total <= 0) return 0
	let lo = 0
	let hi = total - 1
	const target = Math.max(0, offset)
	while (lo < hi) {
		const mid = (lo + hi + 1) >> 1
		if (layoutOffset(mid, groups, itemHeight, headerHeight) <= target) lo = mid
		else hi = mid - 1
	}
	return lo
}
