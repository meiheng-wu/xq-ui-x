/** 建议项数据 */
export interface XqAutoCompleteOption {
	/** 选中后的值（缺省回退为 label） */
	value?: string | number
	/** 显示文本 */
	label: string
	/** 是否禁用 */
	disabled?: boolean
}

/** 选中值 */
export type XqAutoCompleteValue = string | number

/** 弹出方向：bottom-下方，top-上方，auto-按空间自动适配 */
export type XqAutoCompletePlacement = 'bottom' | 'top' | 'auto'

/** 边框样式：default-四周边框，underline-下边框，none-无边框 */
export type XqAutoCompleteBorder = 'default' | 'underline' | 'none'

/** 尺寸 */
export type XqAutoCompleteSize = 'small' | 'normal' | 'large'

/** 远程取数函数：返回建议列表；抛错 / reject 视为取数失败（列表置空并派发 error） */
export type XqAutoCompleteFetchSuggestions = (
	keyword: string,
) => XqAutoCompleteOption[] | Promise<XqAutoCompleteOption[]>

/** 选中建议时的事件负载 */
export interface XqAutoCompleteSelectEvent {
	/** 建议项原始数据 */
	item: XqAutoCompleteOption
	/** 实际写入的值（item.value ?? item.label） */
	value: string | number
}

/** 对外暴露方法 */
export interface XqAutoCompleteExpose {
	/** 收起建议面板 */
	close: () => void
	/** 展开建议面板（disabled 时无效；按当前输入过滤或重新取数） */
	open: () => void
	/** 使输入框获得焦点 */
	focus: () => void
	/** 使输入框失去焦点 */
	blur: () => void
}
