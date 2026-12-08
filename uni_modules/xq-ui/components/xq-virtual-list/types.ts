/**
 * 虚拟长列表类型定义。
 */

/** 列表项渲染作用域 */
export interface XqVirtualListItemScope<T = any> {
	/** 当前条目数据 */
	item: T
	/** 条目在完整数据源中的下标（非窗口内下标） */
	index: number
}

/** 分组头渲染作用域 */
export interface XqVirtualListHeaderScope {
	/** 分组字段值 */
	group: string
	/** 该组在全部分组中的序号 */
	index: number
	/** 该组条目数量 */
	count: number
}

/** 滚动事件参数 */
export interface XqVirtualListScroll {
	/** 竖向滚动距离 */
	scrollTop: number
	/** 横向滚动距离 */
	scrollLeft: number
	/** 内容总高度 */
	scrollHeight: number
	/** 内容总宽度 */
	scrollWidth: number
}

/** 条目点击事件参数 */
export interface XqVirtualListItemClick<T = any> {
	/** 被点击的条目数据 */
	item: T
	/** 条目在完整数据源中的下标 */
	index: number
}

/** 组件实例暴露方法 */
export interface XqVirtualListExpose {
	/** 滚动到指定下标的条目（对齐到顶部） */
	scrollToIndex: (index: number) => void
	/** 滚动到顶部 */
	scrollToTop: () => void
	/** 重新测量可视高度并对齐滚动位置：行高 / 容器尺寸变化（如屏幕旋转）后调用；替换 items 无需调用 */
	refresh: () => void
}
