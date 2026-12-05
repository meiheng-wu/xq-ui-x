/**
 * Pinia 类型扩充：让 defineStore 第三参支持 `persist` 选项，
 * 并为开启持久化的 store 声明 `$persist` / `$clearPersisted` 自定义方法。
 *
 * 与 pinia-plugin-persistedstate 的做法一致，通过模块扩充把配置合并进
 * DefineStoreOptionsBase，使 store 定义处获得类型提示与校验。
 */
import type { PersistOptions } from '../stores/persist'

declare module 'pinia' {
	export interface DefineStoreOptionsBase<S, Store> {
		/** 开启持久化：true 全量持久化，或传配置对象定向持久化 */
		persist?: boolean | PersistOptions
	}

	export interface PiniaCustomProperties {
		/** 立即把当前 state 写入 storage（已开启 persist 的 store 才有） */
		$persist?: () => void
		/** 取消订阅并删除 storage 中的持久化数据；之后 state 变化不再落盘 */
		$clearPersisted?: () => void
	}
}
