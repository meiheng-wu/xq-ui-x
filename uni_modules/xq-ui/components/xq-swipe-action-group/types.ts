/**
 * 滑动操作组容器类型定义。
 */

/** 组容器下发到子项的能力（provide 形态，函数式读取保证动态 props 实时生效） */
export interface XqSwipeGroupProvide {
	/** 登记挂载顺序，返回自增编号（未显式传 name 的子项按此编号标识） */
	registerItem: () => number
	/** 注销子项：顺序编号 + 显式 name */
	unregisterItem: (orderNo: number, name: string | number) => void
	/** 登记显式 name（供 closeAll 按名收起） */
	registerName: (name: string | number) => void
	/**
	 * 互斥订阅：某实例展开后调用 notifyOpen(name)，
	 * 容器把 name 广播给所有订阅者（其它实例收到后收起自己；null 表示全量收起广播）
	 */
	subscribe: (fn: (name: string | number | null) => void) => void
	/** 子项展开时上报自己的 name，容器广播互斥 */
	notifyOpen: (name: string | number) => void
	/** 收起组内全部实例（ref 暴露） */
	closeAll: () => void
}
