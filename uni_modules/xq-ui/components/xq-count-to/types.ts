/**
 * 数字滚动（xq-count-to）公共类型。
 */

/** xq-count-to 的 props */
export interface XqCountToProps {
	/** 目标数值 */
	value?: number
	/** 动画时长毫秒 */
	duration?: number
	/** 小数位数 */
	decimals?: number
	/** 千分位分隔 */
	thousands?: boolean
	/** 前缀符号 */
	prefix?: string
	/** 后缀单位 */
	suffix?: string
	/** 文字颜色，主题色名或色值 */
	color?: string
	/** 字号，数字按 px */
	fontSize?: string | number
	/** 是否加粗 */
	bold?: boolean
	/** 追加到根节点的类名 */
	customClass?: string
}

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqCountToInstance {
	/** 从当前值重新滚动到目标值 */
	start: () => void
	/** 暂停在当前值 */
	pause: () => void
	/** 立即跳到目标值（不播动画） */
	reset: () => void
	/** 暂停后从当前值继续滚到目标值 */
	resume: () => void
}
