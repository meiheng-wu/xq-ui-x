/**
 * 时间线项（xq-time-line-item）公共类型。
 */

import type {
	XqTimeLineItemPlacement,
	XqTimeLineItemSize,
	XqTimeLineItemType,
} from '../xq-time-line/types'

export type { XqTimeLineItemPlacement, XqTimeLineItemSize, XqTimeLineItemType }

/** xq-time-line-item 的 props */
export interface XqTimeLineItemProps {
	/** 时间戳文本 */
	timestamp?: string
	/** 是否隐藏时间戳 */
	hideTimestamp?: boolean
	/** 时间戳是否居中（alternate 模式下覆盖默认位置） */
	center?: boolean
	/** 时间戳位置 */
	placement?: XqTimeLineItemPlacement
	/** 节点主题类型 */
	type?: XqTimeLineItemType
	/** 节点颜色，主题色名或色值 */
	color?: string
	/** 节点尺寸 */
	size?: XqTimeLineItemSize
	/** 自定义节点图标名 */
	icon?: string
	/** 是否空心节点 */
	hollow?: boolean
	/** 标题 */
	title?: string
	/** 时间文本 */
	time?: string
	/** 是否最后一项（通常由容器自动判断） */
	last?: boolean
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
