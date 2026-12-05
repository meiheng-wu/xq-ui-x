/** 绑定值：单选为 'HH:mm:ss' 字符串，is-range 时为 [开始, 结束] 数组 */
export type XqTimePickerValue = string | string[]

/** 边框样式：default-四周边框，underline-下边框，none-无边框 */
export type XqTimePickerMode = 'default' | 'underline' | 'none'

/** 尺寸 */
export type XqTimePickerSize = 'small' | 'normal' | 'large'

/** 选中文字对齐 */
export type XqTimePickerAlign = 'left' | 'center' | 'right'

/** 弹出方向：bottom-下方，top-上方，auto-按空间自动适配 */
export type XqTimePickerPlacement = 'bottom' | 'top' | 'auto'

/** 滚轮单元格 */
export interface XqTimeCell {
	/** 显示文本，两位补零，如 08 */
	label: string
	/** 数值 */
	value: number
	/** 是否禁用（置灰，滚轮落点会被弹回） */
	disabled?: boolean
}

/** 解析后的时分秒（组件内部使用） */
export interface XqTimeParsed {
	/** 时（0-23，24 小时制） */
	h: number
	/** 分（0-59） */
	m: number
	/** 秒（0-59） */
	s: number
}
