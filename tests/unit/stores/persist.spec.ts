import { describe, it, expect } from 'vitest'
import {
	pickValue,
	setValueByPath,
	createPersistedState,
	hydrateStore,
	uniStorage,
	type PersistOptions,
} from '../../../stores/persist'
import { deepMerge } from '../../../uni_modules/xq-ui/libs/function/deepMerge'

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

describe('hydrateStore', () => {
	it('把快照合并回 store', () => {
		const store: Record<string, unknown> = { token: '', profile: { name: '' } }
		hydrateStore(store, JSON.stringify({ token: 't', profile: { name: 'xq' } }))
		expect(store.token).toBe('t')
		expect(store.profile).toEqual({ name: 'xq' })
	})

	it('空字符串 / 非法 JSON 静默跳过', () => {
		const store: Record<string, unknown> = { token: 'keep' }
		hydrateStore(store, '')
		hydrateStore(store, '{invalid')
		expect(store.token).toBe('keep')
	})

	it('数组 / null 快照不合并', () => {
		const store: Record<string, unknown> = { token: 'keep' }
		hydrateStore(store, '[1,2]')
		hydrateStore(store, 'null')
		expect(store.token).toBe('keep')
	})

	it('合并不丢 store 既有字段', () => {
		const store: Record<string, unknown> = { token: 'old', draft: 'mine' }
		hydrateStore(store, JSON.stringify({ token: 'new' }))
		expect(store.token).toBe('new')
		expect(store.draft).toBe('mine')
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

	it('deepMerge 是 hydrate 的合并实现', () => {
		const target = { a: { x: 1, y: 2 } }
		deepMerge(target, { a: { y: 9 } })
		expect(target).toEqual({ a: { x: 1, y: 9 } })
	})
})
