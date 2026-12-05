/**
 * 表格行（xq-tr）公共类型。
 */

/** xq-tr 的 props */
export interface XqTrProps {
	/** 是否为表头行 */
	head?: boolean
	/** 行键值（多选时用于识别行） */
	keyValue?: string
	/** 是否禁用（禁用时复选框不可点且不参与全选） */
	disabled?: boolean
	/** 是否参与斑马纹 */
	stripe?: boolean
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
