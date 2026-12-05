import { describe, it, expect } from 'vitest'
import { createPinia, setActivePinia, defineStore } from 'pinia'
import { createApp, nextTick, ref } from 'vue'
import { persistPlugin } from '../../../stores/persist'

/**
 * 插件本体测试：真实内置 pinia（3.0.4）+ 内存 storage，覆盖「恢复 → 变更落盘 → 清除」全链路。
 * 只测纯函数会漏掉合并目标（$state）与清除后重写这两个 bug，这里补上。
 * store 用规范的 ref 写法，与生产 stores/counter.ts、user.ts 保持一致。
 */
function createMemoryStorage() {
	const map = new Map<string, string>()
	return {
		getItem: (k: string): string | null => (map.has(k) ? (map.get(k) as string) : null),
		setItem: (k: string, v: string): void => {
			map.set(k, v)
		},
		removeItem: (k: string): void => {
			map.delete(k)
		},
	}
}

/** 每个用例独立的 pinia + app 上下文（插件在 store 创建时注册 watch，独立 pinia 避免跨用例串扰） */
function bootstrap() {
	const storage = createMemoryStorage()
	const pinia = createPinia()
	pinia.use(persistPlugin)
	const app = createApp({ render: () => null })
	app.use(pinia)
	setActivePinia(pinia)
	return { storage }
}

const KEY = 'xq-pinia:plugin-spec'

function defineSpecStore(storage: ReturnType<typeof createMemoryStorage>) {
	// 每次调用返回全新的 store 定义，避免 pinia 缓存上一个用例的实例
	return defineStore(
		'plugin-spec',
		() => {
			const count = ref<number>(0)
			const name = ref<string>('')
			const n = ref<number>(0)
			return { count, name, n }
		},
		{ persist: { key: 'plugin-spec', storage } }
	)
}

describe('persistPlugin 插件本体', () => {
	it('启动时把快照恢复到 store（经 $patch）', () => {
		const { storage } = bootstrap()
		storage.setItem(KEY, JSON.stringify({ count: 7, name: 'restored' }))

		const s = defineSpecStore(storage)()
		// 恢复后 store 属性能读到，storeToRefs / 模板才能拿到恢复值
		expect(s.count).toBe(7)
		expect(s.name).toBe('restored')
		// 快照里没有的字段保留默认值
		expect(s.n).toBe(0)
	})

	it('state 变化后自动落盘（经深度 watch $state）', async () => {
		const { storage } = bootstrap()
		const s = defineSpecStore(storage)()
		expect(storage.getItem(KEY)).toBeNull()

		s.count = 3
		await nextTick()
		expect(JSON.parse(storage.getItem(KEY) as string)).toEqual({ count: 3, name: '', n: 0 })
	})

	it('未声明 persist 的 store 不落盘', async () => {
		const { storage } = bootstrap()
		const useStore = defineStore(
			'no-persist-spec',
			() => {
				const count = ref<number>(0)
				return { count }
			}
		)
		const s = useStore()
		s.count = 1
		await nextTick()
		expect(storage.getItem(KEY)).toBeNull()
	})

	it('$clearPersisted 先取消订阅再删键，之后 state 变化不再落盘', async () => {
		const { storage } = bootstrap()
		const s = defineSpecStore(storage)()
		s.count = 5
		await nextTick()
		expect(storage.getItem(KEY)).not.toBeNull()

		s.$clearPersisted?.()
		expect(storage.getItem(KEY)).toBeNull()

		// 清除后继续改 state，不应再写回
		s.count = 9
		await nextTick()
		expect(storage.getItem(KEY)).toBeNull()
	})

	it('$persist 手动落盘', () => {
		const { storage } = bootstrap()
		const s = defineSpecStore(storage)()
		s.count = 2
		s.$persist?.()
		expect(JSON.parse(storage.getItem(KEY) as string)).toEqual({ count: 2, name: '', n: 0 })
	})

	it('pick 定向持久化：只落盘指定字段', async () => {
		const { storage } = bootstrap()
		const useStore = defineStore(
			'pick-spec',
			() => {
				const token = ref<string>('t')
				const draft = ref<string>('d')
				return { token, draft }
			},
			{ persist: { key: 'pick-key', pick: ['token'], storage } }
		)
		const s = useStore()
		s.token = 't2'
		await nextTick()
		expect(JSON.parse(storage.getItem('xq-pinia:pick-key') as string)).toEqual({ token: 't2' })
	})

	it('回归：store 创建后同步立即赋值也能落盘（$subscribe 在 3.0.4 下会漏掉这种变更）', async () => {
		const { storage } = bootstrap()
		// 创建与赋值之间没有任何 await，模拟启动逻辑里「取到 store 就立刻写入」
		const s = defineSpecStore(storage)()
		s.count = 11
		await nextTick()
		expect(JSON.parse(storage.getItem(KEY) as string).count).toBe(11)
	})

	it('落盘是同步的：改完立刻读 storage 即有值，不依赖 nextTick（改完即退出也不丢）', () => {
		const { storage } = bootstrap()
		const s = defineSpecStore(storage)()
		s.count = 21
		// 没有 await：模拟 onUnload 里写完 token 后页面立即销毁
		expect(JSON.parse(storage.getItem(KEY) as string).count).toBe(21)
	})

	it('回归：嵌套对象属性变更也能落盘', async () => {
		const { storage } = bootstrap()
		const useStore = defineStore(
			'nested-spec',
			() => {
				const profile = ref<{ name: string; tags: string[] }>({ name: 'a', tags: [] })
				return { profile }
			},
			{ persist: { key: 'nested-key', storage } }
		)
		const s = useStore()
		s.profile.name = 'b'
		s.profile.tags.push('x')
		await nextTick()
		expect(JSON.parse(storage.getItem('xq-pinia:nested-key') as string)).toEqual({ profile: { name: 'b', tags: ['x'] } })
	})
})
