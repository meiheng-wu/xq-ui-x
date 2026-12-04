/**
 * 计数器 Store（setup store 写法，对标 starter）。
 * - state：ref
 * - getter：computed
 * - action：普通函数
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore(
	'counter',
	() => {
		// state
		const name = ref<string>('Xq')
		const count = ref<number>(0)

		// getters
		const doubleCount = computed((): number => count.value * 2)
		const countText = computed((): string => `${name.value}: ${count.value}`)

		// actions
		function increment(): void {
			count.value++
		}

		function decrement(): void {
			count.value--
		}

		function rename(): void {
			name.value = name.value === 'Xq' ? 'Xq UI X' : 'Xq'
		}

		function reset(): void {
			name.value = 'Xq'
			count.value = 0
		}

		return { name, count, doubleCount, countText, increment, decrement, rename, reset }
	},
	{
		// 全量持久化：应用重启后 count 不丢
		persist: true,
	}
)
