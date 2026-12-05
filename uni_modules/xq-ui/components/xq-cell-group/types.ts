/**
 * 单元格组（xq-cell-group）公共类型。
 */

/** xq-cell-group 的 props */
export interface XqCellGroupProps {
	/** 列表上方的分组标题 */
	title?: string
	/** 是否显示分组外底边框；为 true 时最后一个单元格隐藏自身底边框 */
	border?: boolean
	/** 是否显示分组外顶边框 */
	borderTop?: boolean
	/** 分组标题的内联样式 */
	titleStyle?: string
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
