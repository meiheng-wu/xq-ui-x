/**
 * 节流：首触即执行，间隔 delay 毫秒内的调用合并为一次尾部触发（使用最后一次调用的参数）。
 *
 * 类型说明：`T extends (...args: any[]) => any` 是 TS 官方推荐的高阶函数约束写法；换成 `unknown` 会丢失推断。
 */
export function throttle<T extends (...args: any[]) => any>(
	fn: T,
	delay: number = 300,
): T & { cancel: () => void } {
	let last = 0
	let timer: ReturnType<typeof setTimeout> | null = null
	// 尾部触发要用的参数：每次调用都覆盖，保证延迟执行时拿到的是最新一次的参数
	let lastArgs: Parameters<T> = [] as unknown as Parameters<T>

	const wrapped = ((...args: Parameters<T>) => {
		lastArgs = args
		const now = Date.now()
		const remaining = delay - (now - last)
		if (remaining <= 0) {
			last = now
			fn(...args)
		} else if (timer === null) {
			timer = setTimeout(() => {
				timer = null
				last = Date.now()
				fn(...lastArgs)
			}, remaining)
		}
	}) as T & { cancel: () => void }

	wrapped.cancel = () => {
		if (timer !== null) {
			clearTimeout(timer)
			timer = null
		}
		// 重置时间窗，取消后下一次调用能立即执行
		last = 0
	}

	return wrapped
}

export default throttle
