/**
 * 窗口 / 安全区信息 composable。
 */
import { computed, ref } from 'vue'
import type { SafeAreaInsets } from '../../types/global'

function readWindow(): GetWindowInfoResult {
	try {
		return uni.getWindowInfo()
	} catch (e) {
		return {
			windowWidth: 375,
			windowHeight: 667,
			statusBarHeight: 20,
			pixelRatio: 2,
			screenWidth: 375,
			screenHeight: 667,
			safeArea: { top: 20, left: 0, right: 375, bottom: 667, width: 375, height: 647 },
			safeAreaInsets: { top: 20, left: 0, right: 0, bottom: 0 },
		} as GetWindowInfoResult
	}
}

const windowInfo = ref<GetWindowInfoResult>(readWindow())

/**
 * 缓存值无效时重新读取。
 * App（Android）在应用启动早期读取 getWindowInfo() 会得到 windowWidth = 0，
 * 而模块级 ref 只在 import 时读一次，此后所有下游都会按 0 宽度计算布局/定位
 * （历史 bug：xq-tooltip 气泡因此被夹到左上角）。这里做有效性校正，只修正非法值。
 */
function ensureWindow(): GetWindowInfoResult {
	const cached = windowInfo.value
	if (cached.windowWidth > 0 && cached.windowHeight > 0) return cached
	const next = readWindow()
	if (next.windowWidth > 0 || next.windowHeight > 0) windowInfo.value = next
	return windowInfo.value
}

export function useWindowInfo() {
	return {
		windowInfo,
		windowWidth: computed(() => ensureWindow().windowWidth),
		windowHeight: computed(() => ensureWindow().windowHeight),
		statusBarHeight: computed(() => ensureWindow().statusBarHeight ?? 20),
		pixelRatio: computed(() => ensureWindow().pixelRatio ?? 2),
		refresh: () => {
			windowInfo.value = readWindow()
		},
	}
}

function readInsets(): SafeAreaInsets {
	try {
		const info = uni.getWindowInfo()
		const si = info.safeAreaInsets
		return {
			top: si?.top ?? 0,
			bottom: si?.bottom ?? 0,
			left: si?.left ?? 0,
			right: si?.right ?? 0,
		}
	} catch (e) {
		return { top: 0, bottom: 0, left: 0, right: 0 }
	}
}

/** 安全区（响应式） */
export function useSafeArea() {
	const insets = ref<SafeAreaInsets>(readInsets())
	return {
		insets,
		top: computed(() => insets.value.top),
		bottom: computed(() => insets.value.bottom),
		left: computed(() => insets.value.left),
		right: computed(() => insets.value.right),
		refresh: () => {
			insets.value = readInsets()
		},
	}
}

export default { useWindowInfo, useSafeArea }
