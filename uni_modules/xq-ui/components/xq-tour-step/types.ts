/**
 * 引导步骤（xq-tour-step）公共类型。
 */

import type { XqTourButtonProps, XqTourMask, XqTourPlacement, XqTourRect, XqTourType } from '../xq-tour/types'

export type { XqTourButtonProps, XqTourMask, XqTourPlacement, XqTourRect, XqTourType }

/** xq-tour-step 的 props */
export interface XqTourStepProps {
	/** 引导目标：选择器字符串或矩形 */
	target?: string | XqTourRect
	/** 步骤标题 */
	title?: string
	/** 步骤描述 */
	description?: string
	/** 气泡位置 */
	placement?: XqTourPlacement
	/** 引导类型 */
	type?: XqTourType
	/** 遮罩配置 */
	mask?: XqTourMask
	/** 气泡内容区内联样式 */
	contentStyle?: string
	/** 上一步按钮配置 */
	prevButtonProps?: XqTourButtonProps
	/** 下一步 / 完成按钮配置 */
	nextButtonProps?: XqTourButtonProps
}
