/**
 * 获取元素位置信息（响应式）。
 *
 * ```ts
 * const { rect, getRect, refresh } = useRect('.my-box')
 * onMounted(() => getRect())
 * ```
 */
import { getCurrentInstance, nextTick, ref } from 'vue'
import type { XqRect } from '../../types/global'

export function useRect(selector: string | null = null, all: boolean = false) {
	const rect = ref<XqRect | XqRect[] | null>(all ? [] : null)
	const instance = getCurrentInstance()

	async function getRect(realSelector: string | null = null, delay: number = 0): Promise<XqRect | XqRect[] | null> {
		const target = realSelector || selector
		if (!target) return rect.value
		await nextTick()
		return new Promise((resolve) => {
			setTimeout(() => {
				const query = uni.createSelectorQuery().in(instance?.proxy)
				if (all) {
					query
						.selectAll(target)
						.boundingClientRect((res) => {
							rect.value = res as XqRect[]
							resolve(rect.value)
						})
						.exec()
				} else {
					query
						.select(target)
						.boundingClientRect((res) => {
							rect.value = res as XqRect
							resolve(rect.value)
						})
						.exec()
				}
			}, delay)
		})
	}

	function refresh(selector2?: string | null, delay?: number) {
		return getRect(selector2, delay)
	}

	return { rect, getRect, refresh }
}

export default useRect
