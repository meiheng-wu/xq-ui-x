/**
 * 索引列表类型定义。
 */

/** 分组项向容器注册的信息 */
export interface XqIndexItemContext {
	/** 索引字符，如 A、B、C */
	index: string
	/** 锚点元素 id（容器分配，用于 scroll-into-view） */
	id: string
}

/** xq-index-list 向子项注入的上下文 */
export interface XqIndexListProvide {
	/** 注册分组项，返回分配的锚点 id */
	registerItem: (index: string) => string
	unregisterItem: (id: string) => void
}
