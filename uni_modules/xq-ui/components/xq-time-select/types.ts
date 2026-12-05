/** 时间选项数据 */
export interface XqTimeSelectOption {
	/** 选中后的值，固定 HH:mm 格式（如 '11:30'） */
	value: string
	/** 显示文本（受 format 影响） */
	label: string
	/** 是否禁用（早于 minTime / 晚于 maxTime） */
	disabled?: boolean
}

/** 绑定值：HH:mm 格式时间字符串 */
export type XqTimeSelectModelValue = string

/** 弹出方向：bottom-下方，top-上方，auto-按空间自动适配 */
export type XqTimeSelectPlacement = 'bottom' | 'top' | 'auto'

/** 边框样式：default-四周边框，underline-下边框，none-无边框 */
export type XqTimeSelectMode = 'default' | 'underline' | 'none'

/** 尺寸 */
export type XqTimeSelectSize = 'small' | 'normal' | 'large'
