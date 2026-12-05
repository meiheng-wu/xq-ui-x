/**
 * 防抖 / 节流的 composable 版本，自动在组件卸载时取消。
 */
import { onUnmounted } from 'vue'
import { debounce as debounceFn } from '../function/debounce'
import { throttle as throttleFn } from '../function/throttle'

/** 类型约束同 debounce：`(...args: any[]) => any` 为官方推荐写法，保证参数 / 返回值推断 */
export function useDebounce<T extends (...args: any[]) => any>(fn: T, delay: number = 300, immediate: boolean = false) {
	const wrapped = debounceFn(fn, delay, immediate)
	onUnmounted(() => wrapped.cancel())
	return wrapped
}

/** 类型约束同 throttle */
export function useThrottle<T extends (...args: any[]) => any>(fn: T, delay: number = 300) {
	const wrapped = throttleFn(fn, delay)
	onUnmounted(() => wrapped.cancel())
	return wrapped
}
