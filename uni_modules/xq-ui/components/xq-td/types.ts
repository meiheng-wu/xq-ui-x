/**
 * 表格单元格（xq-td）公共类型。
 */

import type { XqTableAlign } from '../xq-table/types'

export type { XqTableAlign }

/** xq-td 的 props */
export interface XqTdProps {
	/** 单元格宽度（px），大于 0 时生效 */
	width?: number
	/** 单元格最小宽度（px） */
	minWidth?: number
	/** 文字对齐 */
	align?: XqTableAlign
	/** 文本最多显示行数，超出省略；0 表示不限制 */
	lines?: number
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
