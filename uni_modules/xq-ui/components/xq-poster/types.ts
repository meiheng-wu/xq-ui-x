/**
 * 分享海报类型定义。
 */

/** 海报风格 */
export type XqPosterType = 'default' | 'primary' | 'success' | 'warning' | 'error'

/**
 * 保存结果类型：
 *   - saved       已保存（Web 下载 / App 与小程序写入相册）；
 *   - empty       海报尚未生成（画布未就绪 / 内容为空）；
 *   - denied      小程序端用户拒绝相册授权且未去设置页开启；
 *   - cancel      用户在系统授权弹窗点了取消；
 *   - unsupported 当前环境不支持保存到相册；
 *   - error       其它失败（写文件失败、系统相册异常等）。
 */
export type XqPosterSaveReason = 'saved' | 'empty' | 'denied' | 'cancel' | 'unsupported' | 'error'

/** 实例暴露方法 */
export interface XqPosterExpose {
	/** 打开分享弹层 */
	open: () => void
	/** 关闭分享弹层 */
	close: () => void
	/** 重新合成海报，返回 base64 dataURL；失败返回空串 */
	generate: () => Promise<string>
	/**
	 * 保存海报：Web 下载文件，App / 小程序写入相册；返回是否成功。
	 * 小程序端已内置相册授权三态处理（未询问过拉起授权弹窗，已拒绝引导去设置页开启后自动续存）。
	 */
	save: () => Promise<boolean>
}
