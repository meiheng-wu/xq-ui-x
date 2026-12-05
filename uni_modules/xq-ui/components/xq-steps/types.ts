/**
 * 步骤条类型定义。
 */

/** 步骤条方向 */
export type XqStepsDirection = 'horizontal' | 'vertical'

/** 步骤条模式：dot 圆点 / number 数字序号 */
export type XqStepsMode = 'dot' | 'number'

/** 步骤状态：wait 等待 / process 进行中 / finish 已完成 / success 成功 / error 失败 */
export type XqStepsStatus = 'wait' | 'process' | 'finish' | 'success' | 'error'

/** list 自动渲染的步骤项 */
export interface XqStepsListItem {
	/** 步骤标题 */
	name?: string
	/** 步骤描述 */
	desc?: string
	/** 步骤图标（xq-icon 的 name） */
	icon?: string
	/** 单步状态覆盖 */
	status?: XqStepsStatus
	/** 允许任意扩展字段 */
	[key: string]: unknown
}

/** xq-steps 向子步骤注入的上下文 */
export interface XqStepsProvide {
	/** 当前激活步骤索引（0 起） */
	active: () => number
	/** 模式：dot 圆点 / number 数字序号 */
	mode: () => XqStepsMode
	/** 进行中步骤的状态（默认 process） */
	processStatus: () => XqStepsStatus
	/** 已完成步骤的状态（默认 finish） */
	finishStatus: () => XqStepsStatus
	/** 排列方向 */
	direction: () => XqStepsDirection
	/** 步骤间距：数字按 px；空串自适应均分 */
	space: () => string | number
	/** 标题与描述是否居中 */
	alignCenter: () => boolean
	/** 是否简洁风格 */
	simple: () => boolean
	/** 激活颜色，已解析为具体色值 / CSS 变量 */
	activeColor: () => string
	/** 未激活颜色，已解析为具体色值 / CSS 变量 */
	inactiveColor: () => string
	/** number 模式已完成步骤的图标名 */
	icon: () => string
	/** 已注册步骤数 */
	stepCount: () => number
	/** 第 boundaryIndex 段连接线（步骤 boundaryIndex → boundaryIndex+1）的颜色：越过激活步着激活色，否则灰 */
	boundaryColor: (boundaryIndex: number) => string
	/** 注册子步骤，返回分配的索引 */
	registerStep: () => number
	/** 注销子步骤 */
	unregisterStep: (index: number) => void
	/** 点击步骤时派发 change */
	emitStepClick: (index: number) => void
}
