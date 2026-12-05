/**
 * 索引列表分组（xq-index-item）公共类型。
 */

/** xq-index-item 的 props */
export interface XqIndexItemProps {
	/** 分组索引（如 A / B / #） */
	index: string
	/** 索引文字颜色，主题色名或色值 */
	color?: string
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
