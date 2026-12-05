/**
 * 表格表头单元格（xq-th）公共类型。
 */

import type { XqTableAlign, XqTableSortOrder } from '../xq-table/types'

export type { XqTableAlign, XqTableSortOrder }

/** xq-th 的 props */
export interface XqThProps {
	/** 单元格宽度（px），大于 0 时生效 */
	width?: number
	/** 单元格最小宽度（px） */
	minWidth?: number
	/** 文字对齐 */
	align?: XqTableAlign
	/** 是否可排序 */
	sortable?: boolean
	/** 排序字段名（sort-change 事件与程序化 sort 用） */
	sortName?: string
	/** 自定义升序图标 */
	sortAscIcon?: string
	/** 自定义降序图标 */
	sortDescIcon?: string
	/** 排序图标尺寸（px） */
	sortIconSize?: number
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}

/** sort-change 事件参数 */
export interface XqThSortChange {
	/** 排序字段名 */
	prop: string
	/** 排序方向 */
	order: XqTableSortOrder
}
