/**
 * 系统信息与平台判断。
 */

/** 获取系统信息（带缓存） */
export function sys(): GetSystemInfoResult {
	const cache = sys as unknown as { _cache?: GetSystemInfoResult }
	if (cache._cache) return cache._cache
	let info: GetSystemInfoResult
	try {
		info = uni.getSystemInfoSync()
	} catch (e) {
		info = {
			platform: 'other',
			osName: 'other',
			osVersion: '',
			brand: '',
			model: '',
			windowWidth: 375,
			windowHeight: 667,
			statusBarHeight: 20,
			pixelRatio: 2,
		} as unknown as GetSystemInfoResult
	}
	cache._cache = info
	return info
}

/** 当前操作系统名：ios | android | harmony | windows | mac | linux | other */
export function os(): string {
	try {
		const info = sys()
		const name = (info.osName || info.platform || '').toLowerCase()
		if (name.indexOf('ios') !== -1) return 'ios'
		if (name.indexOf('android') !== -1) return 'android'
		if (name.indexOf('harmony') !== -1 || name.indexOf('ohos') !== -1) return 'harmony'
		if (name.indexOf('windows') !== -1) return 'windows'
		if (name.indexOf('mac') !== -1) return 'mac'
		if (name.indexOf('linux') !== -1) return 'linux'
		return name || 'other'
	} catch (e) {
		return 'other'
	}
}

/** 当前运行环境：app | web | mp */
export function getPlatform(): 'app' | 'web' | 'mp' {
	let platform: 'app' | 'web' | 'mp' = 'web'
	// #ifdef APP
	platform = 'app'
	// #endif
	// #ifdef MP
	platform = 'mp'
	// #endif
	return platform
}

export function isApp(): boolean {
	return getPlatform() === 'app'
}

export function isH5(): boolean {
	return getPlatform() === 'web'
}

export function isMp(): boolean {
	return getPlatform() === 'mp'
}

export default { sys, os, getPlatform, isApp, isH5, isMp }
