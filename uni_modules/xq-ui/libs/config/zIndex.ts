/**
 * z-index 层级配置。
 * 弹层类组件统一从这里取值，避免各组件各写各的导致遮挡错乱。
 *
 * 全局基准：`xq-config-provider` 的 `z-index`
 * 写入 `zIndexBaseRef` 后，弹层类组件通过 `zIndexFor(key)` 按与默认值的差值
 * 整体平移，保证 toast > loadingPopup > fullScreen > popup > mask 的相对次序不变。
 */
import { ref } from 'vue'
import type { XqZIndexConfig } from './zIndex-types'

/** 当前全局 z-index 基准，默认与下方默认值表的自洽原点一致（1000） */
export const zIndexBaseRef = ref<number>(1000)

/** 显式设置全局 z-index 基准（xq-config-provider 的 z-index 属性调用） */
export function setZIndexBase(value: number): void {
	const n = Math.floor(Number(value))
	if (!Number.isFinite(n) || n <= 0) return
	zIndexBaseRef.value = n
}

/** 按「与基准 1000 的差值」换算当前基准下的实际 z-index */
function shiftFromBase(defaultValue: number): number {
	return defaultValue - 1000 + zIndexBaseRef.value
}

/** 弹层组件统一入口：返回当前全局基准下的 key 层级 */
export function zIndexFor(key: keyof XqZIndexConfig): number {
	return shiftFromBase(zIndex[key])
}

// 类型单一来源在 zIndex-types.ts；此处重新导出以保持对外 API 不变
export type { XqZIndexConfig }

const zIndex: XqZIndexConfig = {
	toast: 10090,
	noNetwork: 10080,
	popup: 10075,
	mask: 10070,
	navbar: 980,
	topTips: 975,
	sticky: 970,
	indexListSticky: 965,
	tabbar: 998,
	dropdown: 985,
	fullScreen: 10095,
	loadingPopup: 10085,
	rootPortal: 10060,
	fileViewer: 10078,
}

export default zIndex
