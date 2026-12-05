/**
 * 倒计时 composable。
 *
 * ```ts
 * const { current, formatted, start, pause, reset } = useCountDown({ seconds: 60, onChange: (v) => {} })
 * start()
 * ```
 */
import { computed, getCurrentScope, onScopeDispose, ref } from 'vue'

export interface XqCountDownOptions {
	/** 倒计时总秒数 */
	seconds: number
	/** 时间间隔（毫秒） */
	interval?: number
	/** 每次变化回调 */
	onChange?: (current: number) => void
	/** 结束回调 */
	onFinish?: () => void
}

function pad(n: number): string {
	return n < 10 ? `0${n}` : String(n)
}

export function useCountDown(options: XqCountDownOptions) {
	const total = ref<number>(options.seconds)
	const current = ref<number>(options.seconds)
	const interval = options.interval ?? 1000
	let timer: ReturnType<typeof setInterval> | null = null
	let counting = false

	const isRunning = computed<boolean>(() => counting)
	const days = computed<number>(() => Math.floor(current.value / 86400))
	const hours = computed<number>(() => Math.floor((current.value % 86400) / 3600))
	const minutes = computed<number>(() => Math.floor((current.value % 3600) / 60))
	const secs = computed<number>(() => Math.floor(current.value % 60))

	/** HH:mm:ss 或 DD:HH:mm:ss */
	const formatted = computed<string>(() => {
		if (days.value > 0) {
			return `${pad(days.value)}:${pad(hours.value)}:${pad(minutes.value)}:${pad(secs.value)}`
		}
		return `${pad(hours.value)}:${pad(minutes.value)}:${pad(secs.value)}`
	})

	function tick() {
		current.value = current.value - 1
		options.onChange?.(current.value)
		if (current.value <= 0) {
			stop()
			options.onFinish?.()
		}
	}

	function stop() {
		counting = false
		if (timer !== null) {
			clearInterval(timer)
			timer = null
		}
	}

	function start() {
		if (counting) return
		// 非正数时长没有可倒计的内容，不启动定时器（否则首个 tick 就会触发 onFinish）
		if (total.value <= 0) return
		if (current.value <= 0) current.value = total.value
		counting = true
		timer = setInterval(tick, interval)
	}

	function pause() {
		stop()
	}

	function reset(seconds?: number) {
		stop()
		if (seconds !== undefined) {
			total.value = seconds
		}
		current.value = total.value
	}

	// 在组件 setup / effectScope 内使用时，作用域销毁自动停表，避免 interval 泄漏后继续写 ref
	if (getCurrentScope()) {
		onScopeDispose(stop)
	}

	return { current, isRunning, days, hours, minutes, seconds: secs, formatted, start, pause, reset }
}

export default useCountDown
