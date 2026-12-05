/**
 * 圆环进度（xq-circle-progress）公共类型。
 */

/** 主题类型 */
export type XqCircleProgressType = 'primary' | 'success' | 'warning' | 'error' | 'info'

/** xq-circle-progress 的 props */
export interface XqCircleProgressProps {
	/** 圆环百分比 0-100；与 percentage 同时传时本属性优先 */
	percent?: number
	/** 圆环百分比 0-100（percentage 旧名，兼容保留） */
	percentage?: number
	/** 主题色，设置后覆盖 activeColor */
	type?: XqCircleProgressType | string
	/** 圆环激活部分颜色，主题色名或色值 */
	activeColor?: string
	/** 圆环激活部分颜色（color 旧名，兼容保留），activeColor 为空时生效 */
	color?: string
	/** 圆环底色，主题色名或色值 */
	inactiveColor?: string
	/** 圆环底色（trackColor 旧名，兼容保留），inactiveColor 为空时生效 */
	trackColor?: string
	/** 整个圆环的直径，单位 px */
	width?: number
	/** 圆环直径（size 旧名，兼容保留），大于 0 时优先于 width */
	size?: number
	/** 圆环线宽，单位 px */
	borderWidth?: number
	/** 圆环线宽（strokeWidth 旧名，兼容保留），大于 0 时优先于 borderWidth */
	strokeWidth?: number
	/** 组件背景色，默认透明 */
	bgColor?: string
	/** 未提供默认插槽时，是否在圆心显示百分比文字 */
	showText?: boolean
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
