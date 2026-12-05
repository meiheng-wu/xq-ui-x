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
import { watch } from 'vue'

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
 * 从 store 实例采集「真正的 state」（纯函数，可单测）。
 *
 * 以 store.$state 的 key 为准：它只含 state，天然不含 getter 与 action。
 * 不能用 storeToRefs + isReadonly 来区分——实测内置 pinia 3.0.4 下
 * storeToRefs 返回的 getter ref 不带只读标记，isReadonly 恒为 false。
 * 按快照拷贝一份，避免把响应式代理写进 storage。
 */
export function collectState(store: { $state?: Record<string, unknown> }): Record<string, unknown> {
	const result: Record<string, unknown> = {}
	const state = store.$state
	if (!state) return result
	Object.keys(state).forEach((key) => {
		const value = state[key]
		if (value !== undefined) result[key] = value
	})
	return result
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

/**
 * 解析 storage 中的旧快照，返回可直接交给 store.$patch 的对象（纯函数，可单测）。
 * 非法 JSON / 数组 / null 返回 null，调用方跳过恢复。
 * 恢复必须走 $patch：它对 setup store 与 options store 都可靠，且不会绕过响应式。
 */
export function parsePersistedState(
	raw: string,
	options: PersistOptions = {}
): Record<string, unknown> | null {
	if (!raw) return null
	let parsed: unknown
	try {
		parsed = (options.deserialize ?? JSON.parse)(raw)
	} catch (e) {
		if (options.debug) console.error('[xq-pinia] persisted state parse failed:', e)
		return null
	}
	if (parsed == null || typeof parsed !== 'object' || Array.isArray(parsed)) return null
	return parsed as Record<string, unknown>
}

/** Pinia 插件本体：给声明了 persist 的 store 注入持久化与恢复能力 */
export function persistPlugin(context: PiniaPluginContext): void {
	const { store, options } = context
	const persistConfig = options.persist
	// 未声明 persist 配置的 store 不做任何事
	if (!persistConfig) return

	const normalized: PersistOptions = persistConfig === true ? {} : persistConfig
	const storage = normalized.storage ?? uniStorage
	const debug = normalized.debug ?? false
	const storageKey = PREFIX + (normalized.key ?? store.$id)

	// 落盘：以 store.$state 的 key 为准采集真正的 state
	const persistState = () => {
		try {
			const snapshot = createPersistedState(collectState(store), normalized)
			storage.setItem(storageKey, snapshot)
		} catch (e) {
			if (debug) console.error('[xq-pinia] persist failed:', e)
		}
	}

	// 启动时恢复一次：用 $patch 写回，对 setup / options store 都可靠且不绕过响应式
	const raw = storage.getItem(storageKey)
	if (raw) {
		const restored = parsePersistedState(raw, normalized)
		if (restored) {
			// 只恢复当前 store 仍然声明的字段，避免旧版本遗留的 key 被 $patch 塞进 state
			const currentKeys = Object.keys(collectState(store))
			const patch: Record<string, unknown> = {}
			currentKeys.forEach((k) => {
				if (k in restored) patch[k] = restored[k]
			})
			if (Object.keys(patch).length > 0) store.$patch(patch as never)
		}
	}

	// 后续变化写入 storage。
	// 不用 store.$subscribe：内置 pinia 3.0.4 下它只在 $patch 时触发，直接赋值
	// （store.count = 1）与嵌套属性变更都不会回调。改用深度 watch $state，已实测可靠。
	// flush: 'sync' 让每次变更立即落盘：默认的异步批量在「改完即退出」
	// （如 onUnload 里写 token 后马上关闭页面）时可能丢掉最后一次变更。
	const stop = watch(
		() => store.$state,
		() => {
			persistState()
		},
		{ deep: true, flush: 'sync' }
	)

	// 暴露给调用方：手动保存 / 清除。
	// 清除必须先停止监听再删键，否则下一次 state 变化会立刻把数据重新写回 storage
	store.$persist = persistState
	store.$clearPersisted = () => {
		stop()
		storage.removeItem(storageKey)
	}
}
