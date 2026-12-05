/**
 * 下拉菜单项（xq-dropdown-item）公共类型。
 */

/** 派发到 command 回调的指令参数 */
export type XqDropdownItemCommand = string | number | Record<string, unknown>

/** xq-dropdown-item 的 props */
export interface XqDropdownItemProps {
	/** 派发到 command 回调的指令参数 */
	command?: XqDropdownItemCommand
	/** 是否禁用 */
	disabled?: boolean
	/** 是否显示分隔线 */
	divided?: boolean
	/** 左侧图标名称（内置图标集，见 xq-icon） */
	icon?: string
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
