/** 顶部提示主题类型 */
export type XqTopTipsType = 'primary' | 'success' | 'warning' | 'error' | 'info'

/** show(options) 入参 */
export interface XqTopTipsOptions {
	/** 提示文字 */
	title: string
	/** 主题类型；未传沿用上一次的值（首次为 primary） */
	type?: XqTopTipsType
	/** 停留时长毫秒数；未传沿用上一次的值（首次为 2000） */
	duration?: number
}
