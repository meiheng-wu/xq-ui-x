/** 动作面板选项 */
export interface XqActionSheetItem {
	/** 选项文字 */
	label: string
	/** 选项值 */
	value?: string
	/** 副标题，显示在 label 下方 */
	subText?: string
	/** 是否禁用 */
	disabled?: boolean
	/** 文字颜色，主题色名或色值（如 error 标红） */
	color?: string
	/** 文字大小，数字按 px */
	fontSize?: string | number
	/** 描述文字，显示在 label 下方（subText 的别名） */
	description?: string
}

/** 顶部提示配置 */
export interface XqActionSheetTips {
	/** 提示文字，为空不渲染 */
	text: string
	/** 提示文字颜色，主题色名或色值 */
	color?: string
	/** 提示文字大小，数字按 px */
	fontSize?: string | number
}

/** 面板关闭来源 */
export type XqActionSheetCloseSource = 'select' | 'cancel' | 'mask' | 'slide-down' | 'programmatic'
