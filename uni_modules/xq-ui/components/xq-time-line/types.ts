/**
 * 时间轴类型定义。
 */

/** 时间线与内容的相对位置 */
export type XqTimeLineMode = 'start' | 'end' | 'alternate' | 'alternate-reverse'

/** 节点类型（danger 内部映射到主题色板的 error） */
export type XqTimeLineItemType = '' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

/** 时间戳位置 */
export type XqTimeLineItemPlacement = 'top' | 'bottom'

/** 节点尺寸 */
export type XqTimeLineItemSize = 'normal' | 'large'

/** xq-time-line 向子节点注入的上下文 */
export interface XqTimeLineProvide {
	/** 时间线与内容的相对位置 */
	mode: () => XqTimeLineMode
	/** 是否逆序排列 */
	reverse: () => boolean
	/** 已注册节点数 */
	itemCount: () => number
	/** 注册子节点，返回分配的索引 */
	registerItem: () => number
	/** 注销子节点 */
	unregisterItem: (index: number) => void
}
