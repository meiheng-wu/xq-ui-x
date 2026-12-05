/**
 * 保存到相册的授权处理（微信小程序）。
 *
 * 微信授权机制（官方文档 developers.weixin.qq.com/miniprogram/dev/framework/open-ability/authorize）：
 *   - 未询问过：调用需授权的接口时弹窗询问，用户同意后接口才会执行；
 *   - 已授权：接口直接执行；
 *   - 已拒绝：**不再弹窗，直接进入接口 fail 回调**；授权关系记录在后台，
 *     直到用户主动删除小程序，所以「拒绝后再点保存没反应」是平台预期行为。
 *
 * 因此 authSetting['scope.writePhotosAlbum'] 有三态，处理各不相同：
 *   - true      已授权 → 直接保存；
 *   - undefined 未询问过（getSetting 只返回请求过的权限，没请求过的 key 不存在）
 *              → 重新发起保存，由接口自己拉起系统授权弹窗；
 *   - false     用户拒绝过 → 弹窗引导，用户确认后 openSetting 打开微信授权设置页勾选权限，
 *               返回后若已开启则自动续存。
 *
 * openSetting 必须由用户点击行为触发（基础库 2.3.0 起），所以拒绝态不能直接静默调起，
 * 必须先经一次确认弹窗（showModal 的 confirm 回调处于用户点击链路内）。
 *
 * 非 MP 平台不涉及 scope 授权（App 端由系统权限管理、Web 端是浏览器下载），直接透传原接口。
 */

/** 保存到相册对应的 scope */
export const SCOPE_WRITE_PHOTOS_ALBUM = 'scope.writePhotosAlbum'

/** 授权状态：granted 已授权 / denied 已拒绝 / undefined 未询问过 */
export type AlbumAuthState = 'granted' | 'denied' | 'undefined'

export type SaveImageToAlbumOptions = {
	filePath: string
	/** 拒绝授权后，引导用户去设置页的弹窗文案；空串用内置文案 */
	denyText?: string
}

export type SaveImageToAlbumResult = {
	/** 是否已写入相册 */
	ok: boolean
	/**
	 * 结果类型：
	 *   - saved       已保存；
	 *   - denied      用户拒绝授权且未去设置页开启（或设置页返回仍未开启）；
	 *   - cancel      用户取消了授权弹窗；
	 *   - unsupported 当前平台不支持保存到相册；
	 *   - error       其它失败（文件不存在、系统相册异常等）。
	 */
	reason: 'saved' | 'denied' | 'cancel' | 'unsupported' | 'error'
	/** 原始错误信息，便于业务排查 */
	errMsg?: string
}

type AuthSettingLike = Record<string, boolean | undefined>

/**
 * 是否按小程序授权流程处理。
 * 生产环境由条件编译决定（MP 端为 true）；单测环境不剥离条件编译，
 * 通过 __setAlbumAuthorizeForTest 注入，以覆盖三态分支。
 */
let useMpFlow = false
// #ifdef MP
useMpFlow = true
// #endif

/** 测试注入用：开启 / 关闭小程序授权流程 */
export function __setAlbumAuthorizeForTest(mp: boolean): void {
	useMpFlow = mp
}

function readScope(authSetting: AuthSettingLike | undefined): AlbumAuthState {
	const value = (authSetting || ({} as AuthSettingLike))[SCOPE_WRITE_PHOTOS_ALBUM]
	if (value === true) return 'granted'
	if (value === false) return 'denied'
	return 'undefined'
}

/**
 * 读取相册授权状态。
 * getSetting 失败（极少数环境异常）按「未询问过」处理：交由接口自己再拉一次授权弹窗，
 * 这是最安全的回退——最多让用户多看到一次弹窗，不会把可用路径堵死。
 */
export function getAlbumAuthState(): Promise<AlbumAuthState> {
	return new Promise((resolve) => {
		if (!useMpFlow || typeof uni.getSetting !== 'function') {
			resolve('granted')
			return
		}
		uni.getSetting({
			success: (res: { authSetting?: AuthSettingLike }) => resolve(readScope(res.authSetting)),
			fail: () => resolve('undefined'),
		})
	})
}

/** errMsg 是否表示用户拒绝 / 取消了授权（与真正的保存失败区分开） */
function isAuthDenyMsg(errMsg: string): boolean {
	const msg = (errMsg || '').toLowerCase()
	return msg.includes('auth deny') || msg.includes('auth denied') || msg.includes('authorize')
}

/** errMsg 是否表示用户在系统授权弹窗点了取消 */
function isCancelMsg(errMsg: string): boolean {
	return (errMsg || '').toLowerCase().includes('cancel')
}

/** 把 fail 回调归一化为结果类型 */
function toFailResult(errMsg: string): SaveImageToAlbumResult {
	if (isCancelMsg(errMsg)) return { ok: false, reason: 'cancel', errMsg }
	if (isAuthDenyMsg(errMsg)) return { ok: false, reason: 'denied', errMsg }
	return { ok: false, reason: 'error', errMsg }
}

/**
 * 引导用户去微信设置页开启相册权限（必须在用户点击行为之后调用）。
 * 返回设置页返回后的授权状态；用户取消弹窗或打开失败返回 null。
 */
export function openAlbumSetting(denyText: string = ''): Promise<AlbumAuthState | null> {
	return new Promise((resolve) => {
		if (!useMpFlow || typeof uni.openSetting !== 'function') {
			resolve(null)
			return
		}
		uni.showModal({
			title: '',
			content: denyText || '保存图片需要相册权限，请在设置中开启「添加到相册」',
			confirmText: '去设置',
			cancelText: '暂不',
			success: (res) => {
				if (!res.confirm) {
					resolve(null)
					return
				}
				uni.openSetting({
					success: (setting) => resolve(readScope(setting.authSetting)),
					fail: () => resolve(null),
				})
			},
			fail: () => resolve(null),
		})
	})
}

/** 已拒绝时的统一收尾：引导去设置页，返回是否已获得授权并可继续保存 */
async function guideIfDenied(denyText: string): Promise<boolean> {
	const state = await getAlbumAuthState()
	if (state !== 'denied') return true
	const next = await openAlbumSetting(denyText)
	return next === 'granted'
}

function writeImage(filePath: string): Promise<SaveImageToAlbumResult> {
	return new Promise((resolve) => {
		if (typeof uni.saveImageToPhotosAlbum !== 'function') {
			resolve({ ok: false, reason: 'unsupported', errMsg: 'saveImageToPhotosAlbum is not supported' })
			return
		}
		uni.saveImageToPhotosAlbum({
			filePath,
			success: () => resolve({ ok: true, reason: 'saved' }),
			fail: (e) => resolve(toFailResult(((e as { errMsg?: string }) || {}).errMsg || '')),
		})
	})
}

function writeVideo(filePath: string): Promise<SaveImageToAlbumResult> {
	return new Promise((resolve) => {
		if (typeof uni.saveVideoToPhotosAlbum !== 'function') {
			resolve({ ok: false, reason: 'unsupported', errMsg: 'saveVideoToPhotosAlbum is not supported' })
			return
		}
		uni.saveVideoToPhotosAlbum({
			filePath,
			success: () => resolve({ ok: true, reason: 'saved' }),
			fail: (e) => resolve(toFailResult(((e as { errMsg?: string }) || {}).errMsg || '')),
		})
	})
}

/**
 * 保存图片到相册（已处理授权三态）。
 *   - 已授权 / 未询问过：直接调用接口（未询问过时由接口拉起系统授权弹窗）；
 *   - 已拒绝：弹窗引导 → 用户确认后打开设置页 → 返回时已开启则自动续存。
 *
 * 返回值 reason 语义见 SaveImageToAlbumResult。业务方通常只需判断 ok，
 * 或针对 denied 做额外提示（内部已弹过引导窗，无需重复弹）。
 */
export async function saveImageToAlbum(options: SaveImageToAlbumOptions): Promise<SaveImageToAlbumResult> {
	if (!(await guideIfDenied(options.denyText || ''))) {
		return { ok: false, reason: 'denied', errMsg: 'auth denied' }
	}
	return writeImage(options.filePath)
}

/**
 * 保存视频到相册（同样需要 scope.writePhotosAlbum，授权三态处理与图片一致）。
 */
export async function saveVideoToAlbum(options: SaveImageToAlbumOptions): Promise<SaveImageToAlbumResult> {
	if (!(await guideIfDenied(options.denyText || ''))) {
		return { ok: false, reason: 'denied', errMsg: 'auth denied' }
	}
	return writeVideo(options.filePath)
}

/** 仅检查是否已授权相册，不触发任何弹窗 */
export function hasAlbumPermission(): Promise<boolean> {
	return getAlbumAuthState().then((state) => state === 'granted')
}

const albumAuthorize = {
	scope: SCOPE_WRITE_PHOTOS_ALBUM,
	getAlbumAuthState,
	openAlbumSetting,
	saveImageToAlbum,
	saveVideoToAlbum,
	hasAlbumPermission,
}

export default albumAuthorize
