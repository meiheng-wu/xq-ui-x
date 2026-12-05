/**
 * 防抖：停止调用 delay 毫秒后才执行，immediate 为 true 时首次立即执行。
 *
 * 类型说明：`T extends (...args: any[]) => any` 是 TS 官方推荐的高阶函数约束写法
 * （与 lib.es5 中 `CallableFunction` 一致）；换成 `unknown` 会丢失参数与返回值推断。
 */
export function debounce<T extends (...args: any[]) => any>(
	fn: T,
	delay: number = 300,
	immediate: boolean = false,
): T & { cancel: () => void } {
	let timer: ReturnType<typeof setTimeout> | null = null

	const wrapped = ((...args: Parameters<T>) => {
		if (timer !== null) {
			clearTimeout(timer)
		}
		if (immediate && timer === null) {
			fn(...args)
		}
		timer = setTimeout(() => {
			timer = null
			if (!immediate) {
				fn(...args)
			}
		}, delay)
	}) as T & { cancel: () => void }

	wrapped.cancel = () => {
		if (timer !== null) {
			clearTimeout(timer)
			timer = null
		}
	}

	return wrapped
}

export default debounce
