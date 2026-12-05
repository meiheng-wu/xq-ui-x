/**
 * 步骤条子项类型定义。
 */

import type { XqStepsStatus } from '../xq-steps/types'

/** xq-step 属性 */
export interface XqStepProps {
	/** 步骤标题 */
	title?: string
	/** 步骤描述文案 */
	description?: string
	/** 自定义图标（xq-icon 的 name），优先于数字 / 勾叉 */
	icon?: string
	/** 单步状态覆盖：设置后不随容器 active 推导 */
	status?: XqStepsStatus
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}

/** 步骤节点底色：实底（process/success/error）或描边（finish/wait） */
export function isSolidStatus(status: XqStepsStatus): boolean {
	return status === 'process' || status === 'success' || status === 'error'
}
