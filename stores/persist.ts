/**
 * Pinia 持久化插件：配置风格对齐 pinia-plugin-persistedstate。
 *
 * ```ts
 * export const useUserStore = defineStore('user', () => {
 *   const token = ref('')
 *   return { token }
 * }, {
 *   persist: {
 *     pick: ['token'],           // 只持久化指定 state；缺省持久化全部
 *     key: 'user',               // 缺省用 store id
 *   },
 * })
 * ```
 *
 * uni-app x 无 localStorage，storage 统一走 uni.setStorageSync / uni.getStorageSync，
 * App / H5 / 微信小程序行为一致。数据保存在各自端的 storage 中，不跨端同步。
 */
import type { PiniaPluginContext } from 'pinia'
import { deepMerge } from '../uni_modules/xq-ui/libs/function/deepMerge'

/** 存储键前缀，避免与页面自身 storage 冲突 */
const PREFIX = 'xq-pinia:'

export interface PersistOptions {
	/** 只持久化指定的 state 字段，支持点号路径（新版 pick 写法；旧版 paths 同样接受） */
	pick?: string[]
	/** 旧版字段名，与 pick 等价 */
	paths?: string[]
	/** storage 键名，缺省 `xq-pinia:<storeId>` */
	key?: string
	/** 存储介质，缺省 uniStorage */
	storage?: {
		getItem(key: string): string | null
		setItem(key: string, value: string): void
		removeItem(key: string): void
	}
	/** 序列化函数，缺省 JSON.stringify */
	serialize?: (value: unknown) => string
	/** 反序列化函数，缺省 JSON.parse */
	deserialize?: (value: string) => unknown
	/** 出错时是否在控制台告警，缺省 false */
	debug?: boolean
}

/** uni storage 适配器：同步 API，全端一致 */
export const uniStorage = {
	getItem(key: string): string | null {
		try {
			const value = uni.getStorageSync(key)
			return value === '' || value == null ? null : (value as string)
		} catch (e) {
			return null
		}
	},
	setItem(key: string, value: string): void {
		try {
			uni.setStorageSync(key, value)
		} catch (e) {
			// storage 满 / 隐私模式下静默失败
		}
	},
	removeItem(key: string): void {
		try {
			uni.removeStorageSync(key)
		} catch (e) {
			// ignore
		}
	},
}

/** 按点号路径取值：'a.b' -> obj.a.b */
export function pickValue(obj: Record<string, unknown>, path: string): unknown {
	if (!path) return undefined
	if (path.indexOf('.') < 0) return obj[path]
	const segments = path.split('.')
	let current: unknown = obj
	for (let i = 0; i < segments.length; i++) {
		if (current == null || typeof current !== 'object') return undefined
		current = (current as Record<string, unknown>)[segments[i]]
	}
	return current
}

/** 按点号路径写入：'a.b' -> obj.a.b = value（中间层不存在则补空对象） */
export function setValueByPath(obj: Record<string, unknown>, path: string, value: unknown): void {
	if (!path) return
	const segments = path.split('.')
	let current = obj
	for (let i = 0; i < segments.length - 1; i++) {
		const seg = segments[i]
		if (!(seg in current) || current[seg] == null || typeof current[seg] !== 'object') {
			current[seg] = {}
		}
		current = current[seg] as Record<string, unknown>
	}
	current[segments[segments.length - 1]] = value
}

/**
 * 生成要持久化的 state 快照字符串（纯函数，可单测）。
 * 指定 pick 时按点号路径抽取；未指定时持久化全部非 undefined 字段。
 */
export function createPersistedState(
	partialState: Record<string, unknown>,
	options: PersistOptions = {}
): string {
	const pickKeys = options.pick ?? options.paths ?? []
	const snapshot: Record<string, unknown> = {}
	if (pickKeys.length > 0) {
		pickKeys.forEach((path) => {
			const value = pickValue(partialState, path)
			if (value !== undefined) {
				setValueByPath(snapshot, path, value)
			}
		})
	} else {
		Object.keys(partialState).forEach((key) => {
			if (partialState[key] !== undefined) {
				snapshot[key] = partialState[key]
			}
		})
	}
	return (options.serialize ?? JSON.stringify)(snapshot)
}

/** 将 storage 中的旧快照合并回 store（纯函数，可单测） */
export function hydrateStore(
	store: Record<string, unknown>,
	raw: string,
	options: PersistOptions = {}
): void {
	if (!raw) return
	let parsed: unknown
	try {
		parsed = (options.deserialize ?? JSON.parse)(raw)
	} catch (e) {
		if (options.debug) console.error('[xq-pinia] persisted state parse failed:', e)
		return
	}
	if (parsed == null || typeof parsed !== 'object' || Array.isArray(parsed)) return
	deepMerge(store, parsed as Record<string, unknown>)
}

/** Pinia 插件本体：给声明了 persist 的 store 注入持久化与恢复能力 */
export function persistPlugin(context: PiniaPluginContext): void {
	const { store, options } = context
	const persistConfig = (options as { persist?: boolean | PersistOptions }).persist
	// 未声明 persist 配置的 store 不做任何事
	if (!persistConfig) return

	const normalized: PersistOptions = persistConfig === true ? {} : persistConfig
	const storage = normalized.storage ?? uniStorage
	const deserialize = normalized.deserialize ?? JSON.parse
	const debug = normalized.debug ?? false
	const storageKey = PREFIX + (normalized.key ?? store.$id)

	const persistState = () => {
		try {
			const snapshot = createPersistedState(store.$state as Record<string, unknown>, normalized)
			storage.setItem(storageKey, snapshot)
		} catch (e) {
			if (debug) console.error('[xq-pinia] persist failed:', e)
		}
	}

	// 启动时恢复一次
	const raw = storage.getItem(storageKey)
	if (raw) {
		hydrateStore(store as unknown as Record<string, unknown>, raw, { ...normalized, deserialize })
	}

	// 后续变化写入 storage
	store.$subscribe(() => {
		persistState()
	})

	// 暴露给调用方：手动保存 / 清除
	;(store as unknown as Record<string, unknown>).$persist = persistState
	;(store as unknown as Record<string, unknown>).$clearPersisted = () => {
		storage.removeItem(storageKey)
	}
}
