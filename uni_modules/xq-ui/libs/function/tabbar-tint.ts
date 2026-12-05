/**
 * 原生 tabBar 图标随主题染色（微信小程序端）。
 *
 * 背景：pages.json 的 tabBar 图标是烤色 PNG（选中蓝 / 未选中灰烧死在图里），
 * setTabBarStyle 只能改文字与背景色，图标颜色无法跟随主题 / 暗黑变化。
 * H5 端由 configProvider.tintTabBarIcons 用 DOM mask 染色；本模块补齐微信小程序端：
 *
 *   createOffscreenCanvas(2d) → drawImage 原图 → globalCompositeOperation = 'source-in'
 *   → fill 主题色 → canvasToTempFilePath 导出 png 临时文件 → setTabBarItem 换图。
 *
 * 依据官方文档：
 *   - setTabBarItem（wx.setTabBarItem）：2.7.0 起图片支持临时文件与网络文件，icon ≤ 40kb；
 *   - createOffscreenCanvas：基础库 2.16.1 起（type: '2d'）；
 *   - 换图不需要用户授权，失败多为 tabBar 未挂载（启动早期），用退避重试覆盖。
 *
 * 小程序运行时读不到 pages.json，tab 清单由业务在 onLaunch 注册（与 pages.json 保持一致），
 * 传入当前主题色可在注册后立即完成首次染色（覆盖冷启动已持久化非默认主题的场景）：
 *   const vars = useTheme().cssVars.value
 *   registerTabBarIcons(TAB_LIST, {
 *     primary: vars['--xq-color-primary'] || '#4080ff',
 *     tips: vars['--xq-text-color-tips'] || '#909399',
 *   })
 * 之后主题 / 暗黑切换时 configProvider 会带当前主题色自动调用 syncTabBarIcons。
 *
 * 仅 MP-WEIXIN：其余小程序平台的离屏 canvas / 换图 API 形态不同；
 * App 端（uni-app x）无 createOffscreenCanvas，均保持原生图标不染色。
 */

/** 单个 tab 的图标清单（与 pages.json tabBar list 一致；pagePath 不带前导斜杠） */
export type TabBarIconEntry = {
	pagePath: string
	iconPath: string
	selectedIconPath: string
}

/** 同步结果：applied 已应用 / skipped 无需处理（未注册 / 同色 / 进行中）/ failed 失败可重试 */
export type TabBarIconSyncStatus = 'applied' | 'skipped' | 'failed'

/** 是否走微信小程序染色流程。生产由条件编译决定；单测经 __setTabBarTintForTest 注入 */
let useMpFlow = false
// #ifdef MP-WEIXIN
useMpFlow = true
// #endif

/** 业务注册的 tab 清单 */
let entries: TabBarIconEntry[] = []

/** 染色产物缓存：`${原始路径}|${色值}` → 临时文件路径（同色重切主题 / 重进页面免重绘） */
const cache = new Map<string, string>()

/** 上一次成功应用的颜色键（primary|tips），同色重触发直接跳过 */
let lastAppliedKey = ''

/** 一次同步进行中标记，防重入 */
let pending = false

/** 测试注入用：开启 / 关闭微信小程序染色流程 */
export function __setTabBarTintForTest(mp: boolean): void {
	useMpFlow = mp
}

/** 测试注入用：清空注册清单 / 缓存 / 状态 */
export function __resetTabBarTintForTest(): void {
	entries = []
	cache.clear()
	lastAppliedKey = ''
	pending = false
}

/** 包内路径补前导斜杠；临时文件 / 绝对路径 / 网络地址原样返回 */
function absPath(p: string): string {
	const v = String(p || '').trim()
	if (v === '' || v.startsWith('/') || v.startsWith('wxfile:') || v.startsWith('http')) return v
	return '/' + v
}

/**
 * 注册原生 tabBar 图标清单（小程序运行时读不到 pages.json，需要业务提供）。
 * pagePath 统一去掉前导斜杠、图标路径统一转为绝对路径（/static/...），
 * 绝对路径在 getImageInfo / setTabBarItem 下均按项目根解析，不受当前页面目录影响。
 * 传入 colors 时注册后立即按当前主题色完成首次染色（带启动期退避重试）。
 */
export function registerTabBarIcons(
	list: TabBarIconEntry[],
	colors?: { primary: string; tips: string },
): void {
	entries = (list || []).map((e) => ({
		pagePath: String(e.pagePath || '').replace(/^\//, ''),
		iconPath: absPath(e.iconPath),
		selectedIconPath: absPath(e.selectedIconPath),
	}))
	if (colors && String(colors.primary || '').trim() !== '' && String(colors.tips || '').trim() !== '') {
		void syncTabBarIcons(colors.primary, colors.tips, [600, 1500, 3000])
	}
}

/** 宽松类型的 uni 端点（createOffscreenCanvas / createImage 等不在 uni-app x 类型里） */
type LooseUni = {
	createOffscreenCanvas?: (opts: { type: string; width: number; height: number }) => LooseCanvas
	getImageInfo?: (o: { src: string; success: (res: { width: number; height: number }) => void; fail: (e: { errMsg?: string }) => void }) => void
	canvasToTempFilePath?: (o: { canvas?: unknown; fileType?: string; success: (res: { tempFilePath: string }) => void; fail: (e: { errMsg?: string }) => void }) => void
	setTabBarItem?: (o: { index: number; iconPath?: string; selectedIconPath?: string; success?: () => void; fail?: () => void }) => void
}
type LooseCanvas = {
	getContext: (type: string) => LooseCtx | null
	createImage: () => LooseImage
}
type LooseCtx = {
	clearRect: (x: number, y: number, w: number, h: number) => void
	drawImage: (img: LooseImage, x: number, y: number, w: number, h: number) => void
	fillRect: (x: number, y: number, w: number, h: number) => void
	globalCompositeOperation: string
	fillStyle: string
}
type LooseImage = {
	src: string
	onload: (() => void) | null
	onerror: ((e?: unknown) => void) | null
}

/**
 * 把一张烤色 PNG 按目标色重绘为临时 png：
 * alpha 通道作遮罩（source-in 只保留交集并填色），轮廓与抗锯齿边缘原样保留。
 * 同「原图 + 色」的产物入缓存，重复切换主题零开销。
 */
function tintIcon(src: string, color: string): Promise<string> {
	const key = src + '|' + color
	const hit = cache.get(key)
	if (hit) return Promise.resolve(hit)
	return new Promise((resolve, reject) => {
		const u = uni as unknown as LooseUni
		if (typeof u.createOffscreenCanvas !== 'function' || typeof u.getImageInfo !== 'function') {
			reject(new Error('offscreen canvas unsupported'))
			return
		}
		u.getImageInfo({
			src,
			success: (info) => {
				try {
					const w = Math.max(1, Math.round(info.width))
					const h = Math.max(1, Math.round(info.height))
					const canvas = u.createOffscreenCanvas!({ type: '2d', width: w, height: h })
					const ctx = canvas.getContext('2d')
					if (ctx == null) {
						reject(new Error('2d context unavailable'))
						return
					}
					const img = canvas.createImage()
					img.onload = () => {
						try {
							ctx.clearRect(0, 0, w, h)
							ctx.drawImage(img, 0, 0, w, h)
							// source-in：只保留原图 alpha 范围，并整体填成主题色
							ctx.globalCompositeOperation = 'source-in'
							ctx.fillStyle = color
							ctx.fillRect(0, 0, w, h)
							u.canvasToTempFilePath!({
								canvas,
								fileType: 'png',
								success: (res) => {
									cache.set(key, res.tempFilePath)
									resolve(res.tempFilePath)
								},
								fail: (e) => reject(new Error(e.errMsg || 'canvasToTempFilePath fail')),
							})
						} catch (err) {
							reject(err as Error)
						}
					}
					img.onerror = () => reject(new Error('image load fail: ' + src))
					img.src = src
				} catch (err) {
					reject(err as Error)
				}
			},
			fail: (e) => reject(new Error(e.errMsg || 'getImageInfo fail: ' + src)),
		})
	})
}

/** 单次同步（无重试）：全部 tab 换图成功返回 applied，可重试失败返回 failed */
function syncOnce(primary: string, tips: string): Promise<TabBarIconSyncStatus> {
	return new Promise((resolve) => {
		if (!useMpFlow || entries.length === 0 || pending) {
			resolve('skipped')
			return
		}
		const key = primary + '|' + tips
		if (key === lastAppliedKey) {
			resolve('skipped')
			return
		}
		pending = true
		const u = uni as unknown as LooseUni
		if (typeof u.setTabBarItem !== 'function') {
			pending = false
			resolve('failed')
			return
		}
		// 每个 tab 同时需要未选中 / 选中两张染色图
		Promise.all(
			entries.flatMap((e) => [tintIcon(e.iconPath, tips), tintIcon(e.selectedIconPath, primary)]),
		)
			.then((paths) => {
				let cursor = 0
				const applyNext = (): void => {
					if (cursor >= entries.length) {
						pending = false
						lastAppliedKey = key
						resolve('applied')
						return
					}
					const index = cursor
					const iconPath = paths[index * 2]
					const selectedIconPath = paths[index * 2 + 1]
					cursor += 1
					u.setTabBarItem!({
						index,
						iconPath,
						selectedIconPath,
						success: () => applyNext(),
						fail: () => {
							// tabBar 未挂载（启动早期）或单项超限：中止本轮
							pending = false
							resolve('failed')
						},
					})
				}
				applyNext()
			})
			.catch(() => {
				pending = false
				resolve('failed')
			})
	})
}

/**
 * 按主题色同步原生 tabBar 图标：未选中项染 tips 色，选中项染 primary 色。
 * - 非 MP-WEIXIN / 清单未注册 / 同色重复调用 / 有同步进行中：resolve('skipped')；
 * - 染色或换图失败（tabBar 未挂载等）：resolve('failed')，按 retryDelays 退避重试。
 */
export function syncTabBarIcons(
	primary: string,
	tips: string,
	retryDelays: number[] = [],
): Promise<TabBarIconSyncStatus> {
	const run = (attempt: number): Promise<TabBarIconSyncStatus> => {
		return syncOnce(primary, tips).then((status) => {
			if (status !== 'failed' || attempt >= retryDelays.length) return status
			return new Promise<TabBarIconSyncStatus>((resolve) => {
				setTimeout(() => {
					run(attempt + 1).then(resolve)
				}, retryDelays[attempt])
			})
		})
	}
	return run(0)
}
