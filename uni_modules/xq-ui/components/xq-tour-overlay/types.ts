/**
 * 引导遮罩层（xq-tour-overlay）公共类型。
 *
 * 通常由 xq-tour / xq-tour-step 内部渲染，业务方一般无需直接使用；
 * 导出类型供需要自定义引导层时引用。
 */

import type { XqTourButtonProps, XqTourDefaults, XqTourStep } from '../xq-tour/types'

/** xq-tour-overlay 的 props */
export interface XqTourOverlayProps {
	/** 当前步骤配置 */
	step?: XqTourStep
	/** 当前步骤下标 */
	index?: number
	/** 总步骤数 */
	total?: number
	/** 容器下发的默认配置 */
	defaults?: XqTourDefaults
	/** 刷新Key：目标位置变化时递增以重新测量 */
	refreshKey?: number
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}

/** 引导按钮配置（透传给 xq-tour 的按钮） */
export type { XqTourButtonProps }
