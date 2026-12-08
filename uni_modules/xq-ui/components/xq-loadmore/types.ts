/**
 * 加载更多类型定义。
 */

/** 加载更多状态：loadmore 加载更多（可点击）/ loading 加载中 / nomore 没有更多了 */
export type XqLoadmoreStatus = 'loadmore' | 'loading' | 'nomore'

/** 组件实例暴露方法 */
export interface XqLoadmoreExpose {
	/** 重新拉取数据（等价于点击「加载更多」区域，仅在 loadmore 状态触发） */
	load: () => void
	/** 设置当前状态（内部自持状态时生效；受控模式请直接回写 v-model:status） */
	setStatus: (status: XqLoadmoreStatus) => void
}
