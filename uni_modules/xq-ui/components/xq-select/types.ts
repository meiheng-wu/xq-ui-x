/** 选项数据 */
export interface XqSelectOption {
	/** 选中后的值 */
	value: string | number
	/** 显示文本 */
	label: string
	/** 是否禁用 */
	disabled?: boolean
}

/** 绑定值：单选 string | number，multiple 时为 (string | number)[] */
export type XqSelectModelValue = string | number | (string | number)[]

/** 弹出方向：bottom-下方，top-上方，auto-按空间自动适配 */
export type XqSelectPlacement = 'bottom' | 'top' | 'auto'

/** 边框样式：default-四周边框，underline-下边框，none-无边框 */
export type XqSelectMode = 'default' | 'underline' | 'none'

/** 尺寸 */
export type XqSelectSize = 'small' | 'normal' | 'large'
