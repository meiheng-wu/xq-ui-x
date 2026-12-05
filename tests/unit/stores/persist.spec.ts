import { describe, it, expect } from 'vitest'
import { createPinia, setActivePinia, defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
	pickValue,
	setValueByPath,
	createPersistedState,
	parsePersistedState,
	collectState,
	uniStorage,
	type PersistOptions,
} from '../../../stores/persist'

describe('pickValue', () => {
	it('取一级字段', () => {
		expect(pickValue({ a: 1 }, 'a')).toBe(1)
	})

	it('取嵌套字段', () => {
		expect(pickValue({ a: { b: { c: 'x' } } }, 'a.b.c')).toBe('x')
	})

	it('路径不存在返回 undefined', () => {
		expect(pickValue({ a: 1 }, 'b')).toBeUndefined()
		expect(pickValue({ a: { b: 1 } }, 'a.c')).toBeUndefined()
	})

	it('中途为 null/原始值时安全返回 undefined', () => {
		expect(pickValue({ a: null }, 'a.b')).toBeUndefined()
		expect(pickValue({ a: 3 }, 'a.b')).toBeUndefined()
	})

	it('空路径返回 undefined', () => {
		expect(pickValue({ a: 1 }, '')).toBeUndefined()
	})
})

describe('setValueByPath', () => {
	it('写入一级字段', () => {
		const obj: Record<string, unknown> = {}
		setValueByPath(obj, 'a', 1)
		expect(obj.a).toBe(1)
	})

	it('写入嵌套字段并自动补中间层', () => {
		const obj: Record<string, unknown> = {}
		setValueByPath(obj, 'a.b.c', 'v')
		expect(obj.a).toEqual({ b: { c: 'v' } })
	})

	it('中途为原始值时替换为对象', () => {
		const obj: Record<string, unknown> = { a: 3 }
		setValueByPath(obj, 'a.b', 2)
		expect(obj.a).toEqual({ b: 2 })
	})

	it('空路径不写入', () => {
		const obj: Record<string, unknown> = {}
		setValueByPath(obj, '', 1)
		expect(obj).toEqual({})
	})
})

describe('createPersistedState', () => {
	it('未指定 pick 时持久化全部非 undefined 字段', () => {
		const raw = createPersistedState({ a: 1, b: undefined, c: 'x' })
		expect(JSON.parse(raw)).toEqual({ a: 1, c: 'x' })
	})

	it('指定 pick 时只保留选中字段', () => {
		const raw = createPersistedState({ token: 't', draft: 'd' }, { pick: ['token'] })
		expect(JSON.parse(raw)).toEqual({ token: 't' })
	})

	it('pick 支持点号嵌套路径', () => {
		const raw = createPersistedState({ profile: { name: 'xq' }, draft: 'd' }, { pick: ['profile.name'] })
		expect(JSON.parse(raw)).toEqual({ profile: { name: 'xq' } })
	})

	it('pick 中不存在的字段不产生 undefined 快照', () => {
		const raw = createPersistedState({ a: 1 }, { pick: ['missing'] })
		expect(JSON.parse(raw)).toEqual({})
	})

	it('支持自定义 serialize', () => {
		const raw = createPersistedState({ a: 1 }, { serialize: () => 'custom' })
		expect(raw).toBe('custom')
	})
})

describe('parsePersistedState', () => {
	it('解析合法快照为可 patch 对象', () => {
		const parsed = parsePersistedState(JSON.stringify({ token: 't', profile: { name: 'xq' } }))
		expect(parsed).toEqual({ token: 't', profile: { name: 'xq' } })
	})

	it('空字符串 / 非法 JSON 返回 null', () => {
		expect(parsePersistedState('')).toBeNull()
		expect(parsePersistedState('{invalid')).toBeNull()
	})

	it('数组 / null / 原始值快照返回 null', () => {
		expect(parsePersistedState('[1,2]')).toBeNull()
		expect(parsePersistedState('null')).toBeNull()
		expect(parsePersistedState('42')).toBeNull()
	})

	it('支持自定义 deserialize', () => {
		const parsed = parsePersistedState('a=1', { deserialize: () => ({ a: '1' }) })
		expect(parsed).toEqual({ a: '1' })
	})
})

describe('collectState（回归：setup store 的 $state 为空时仍能采集，且排除 getter / action）', () => {
	it('只采集可写的 state，排除只读 getter 与 action', () => {
		setActivePinia(createPinia())
		const useStore = defineStore('collect-spec', () => {
			const count = ref(0)
			const name = ref('x')
			const double = computed((): number => count.value * 2)
			const inc = (): void => {
				count.value++
			}
			return { count, name, double, inc }
		})
		const s = useStore()
		expect(collectState(s)).toEqual({ count: 0, name: 'x' })
	})
})

describe('uniStorage 适配器', () => {
	it('读取空值返回 null（storage 桩 getStorageSync 固定返回空串）', () => {
		expect(uniStorage.getItem('xq-never-set')).toBeNull()
	})

	it('set / remove 不抛错（容错职责）', () => {
		expect(() => uniStorage.setItem('xq-test-key', 'v1')).not.toThrow()
		expect(() => uniStorage.removeItem('xq-test-key')).not.toThrow()
	})
})

describe('插件 normalize 行为（经 createPersistedState 组合验证）', () => {
	it('旧版 paths 与新版 pick 等价', () => {
		const state = { a: 1, b: 2 }
		const opts: PersistOptions = { paths: ['a'] }
		expect(createPersistedState(state, opts)).toBe(createPersistedState(state, { pick: ['a'] }))
	})
})
