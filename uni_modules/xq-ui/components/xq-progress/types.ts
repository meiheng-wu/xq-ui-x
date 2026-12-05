/**
 * 进度条类型定义。
 */

/** 进度条形态：线形 / 环形 / 仪表盘形 */
export type XqProgressType = 'line' | 'circle' | 'dashboard'

/** 进度条状态：success 成功 / exception 失败 / warning 警告 */
export type XqProgressStatus = '' | 'success' | 'exception' | 'warning'

/** 线形进度条端部形状：round 两端胶囊 / square 小圆角 */
export type XqProgressShape = 'round' | 'square'

/** 环形与仪表盘两端形状：round 圆头（默认，用圆点补端头）/ butt / square 平头 */
export type XqProgressLinecap = 'round' | 'butt' | 'square'

/** 渐变色标（color 传数组时的元素） */
export interface XqProgressColorStop {
	/** 色值或主题色名 */
	color: string
	/** 该色标在 0-100 中的位置，缺省按数组均分 */
	percentage?: number
}

/**
 * 进度条颜色：
 * - 字符串：主题色名（primary / success / warning / error / info）或任意色值，也可直接给渐变字符串
 * - 函数：接收当前百分比，返回色值或渐变
 * - 数组：按色标分段取色
 */
export type XqProgressColor = string | ((percentage: number) => string) | Array<string | XqProgressColorStop>
