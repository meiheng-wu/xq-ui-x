/**
 * 读取系统主题。
 *
 * 平台差异（均经官方文档核实）：
 *   - App：`uni.getAppBaseInfo().appTheme`（Android 10+ / iOS 13+，需项目开启 darkmode）
 *   - Web：`uni.getAppBaseInfo().hostTheme` 或 `matchMedia`
 *   - 微信小程序：`uni.getAppBaseInfo().theme`（基础库 2.20.1+，需 manifest 声明 darkmode:true）
 *   - 支付宝小程序：**不支持** `getAppBaseInfo`，但 `uni.getSystemInfoSync().theme` 可用
 *     （同样需 manifest `mp-alipay.darkmode: true`）
 *
 * 因此 MP 分支统一读 `getSystemInfoSync().theme`：微信 / 支付宝 / 百度 / 抖音 / QQ 一致；
 * 任一环节失败均回退 light，保证不会因平台差异抛错。
 */
export type SystemTheme = 'light' | 'dark'

/** 从 `getSystemInfo` 结果中读取 `theme`（支付宝 / 微信 / 其它小程序通用） */
function readThemeFromSystemInfo(): SystemTheme | null {
	try {
		const info = uni.getSystemInfoSync() as unknown as { theme?: string }
		return info.theme === 'dark' ? 'dark' : info.theme === 'light' ? 'light' : null
	} catch (e) {
		return null
	}
}

export function getSystemDarkMode(): SystemTheme {
	try {
		// #ifdef MP
		// 小程序：getAppBaseInfo 在支付宝不可用，统一走 getSystemInfoSync
		const mpTheme = readThemeFromSystemInfo()
		if (mpTheme !== null) return mpTheme
		// #endif

		const info = uni.getAppBaseInfo()
		// #ifdef APP
		if (info.appTheme === 'dark') {
			return 'dark'
		}
		// #endif
		// #ifdef WEB
		if (info.hostTheme === 'dark') {
			return 'dark'
		}
		// #endif
	} catch (e) {
		console.warn('[xq-ui] getSystemDarkMode failed', e)
	}
	return 'light'
}
