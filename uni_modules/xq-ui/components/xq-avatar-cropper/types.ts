/** 裁剪框形状 */
export type XqAvatarCropperShape = 'circle' | 'square'

/** 导出图片格式 */
export type XqAvatarCropperExportFormat = 'png' | 'jpeg'

/**
 * 保存结果类型：
 *   - saved       已保存（Web 下载 / App 与小程序写入相册）；
 *   - empty       没有可保存的图片（未确定裁剪）；
 *   - denied      小程序端用户拒绝相册授权且未去设置页开启；
 *   - cancel      用户在系统授权弹窗点了取消；
 *   - unsupported 当前环境不支持保存到相册；
 *   - error       其它失败（写文件失败、系统相册异常等）。
 */
export type XqAvatarCropperSaveReason = 'saved' | 'empty' | 'denied' | 'cancel' | 'unsupported' | 'error'

/** 实例暴露方法 */
export interface XqAvatarCropperExpose {
	/** 打开系统相册 / 相机选图 */
	choose: () => void
	/** 重置为初始缩放与居中位置 */
	reset: () => void
	/** 按当前裁剪框导出 base64 dataURL，未加载图片返回空串 */
	crop: () => string
	/**
	 * 保存裁剪结果：Web 下载文件，App / 小程序写入相册；返回是否成功。
	 * 小程序端已内置相册授权三态处理（未询问过拉起授权弹窗，已拒绝引导去设置页开启后自动续存）。
	 */
	save: () => Promise<boolean>
}
