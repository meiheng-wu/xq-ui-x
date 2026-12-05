/**
 * xq-tooltip 全局单开协调（模块级，跨实例共享）。
 * 同一时刻全局只保留一个气泡：任一实例打开时广播，其它实例自行收起。
 */

type Handler = (id: number) => void

let uid = 0
const handlers = new Set<Handler>()

/** 取下一个实例 id */
export const nextTooltipId = (): number => ++uid

/** 广播「某个实例的气泡已打开」 */
export const notifyTooltipOpen = (id: number): void => {
	handlers.forEach((h) => h(id))
}

/** 订阅打开广播（组件挂载时调用） */
export const addTooltipOpenListener = (h: Handler): void => {
	handlers.add(h)
}

/** 退订（组件卸载时调用） */
export const removeTooltipOpenListener = (h: Handler): void => {
	handlers.delete(h)
}
