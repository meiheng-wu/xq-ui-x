/**
 * 按钮组（xq-button-group）公共类型。
 */

/** xq-button-group 的 props */
export interface XqButtonGroupProps {
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}

/** 子按钮在组内的位置（由 xq-button-group 自动分配） */
export type XqButtonGroupPosition = 'first' | 'middle' | 'last' | 'single'
