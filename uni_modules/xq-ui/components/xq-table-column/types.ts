/**
 * 声明式表格列（xq-table-column）公共类型。
 *
 * 列的 Props 与 `XqTableColumnDef` 字段一一对应，组件挂载时把 props 快照注册给 xq-table。
 */

import type { XqTableFilterOptionDef, XqTableRow } from '../xq-table/types'

export type { XqTableFilterOptionDef, XqTableRow }

/** xq-table-column 的 props */
export type XqTableColumnProps = XqTableColumnPropsInterface

/** 与 xq-table 的 XqTableColumnDef 同构（保持独立命名，便于按组件引用） */
export interface XqTableColumnPropsInterface {
	/** 数据字段名 */
	prop?: string
	/** 表头标题 */
	label?: string
	/** 表头标题别名（与 label 等价，label 优先） */
	title?: string
	/** 特殊列：index 序号列 / selection 多选列 */
	type?: string
	/** 列宽（px）；静态属性 width="150" 传入为字符串，内部换算数值 */
	width?: number | string
	/** 最小列宽（px） */
	minWidth?: number | string
	/** 固定列：true / 'left' 固定左侧，'right' 固定右侧 */
	fixed?: boolean | string
	/** 是否开启排序：true 组件内排序；'custom' 仅触发事件 */
	sortable?: boolean | string
	/** 自定义比较函数 */
	sortMethod?: ((a: XqTableRow, b: XqTableRow) => number) | null
	/** 自定义升序图标 */
	sortAscIcon?: string
	/** 自定义降序图标 */
	sortDescIcon?: string
	/** 单元格内容格式化 */
	formatter?: ((row: XqTableRow, rowIndex: number) => string) | null
	/** 文字对齐 */
	align?: string
	/** 表头单独对齐，空串时跟随 align */
	headerAlign?: string
	/** 文本最多显示行数，超出省略；0 表示不限制 */
	lines?: number | string
	/**
	 * 该列内容交给插槽渲染：
	 * - true：内容交给静态 #cell 插槽（按 prop 分支），全端可用；
	 * - 字符串（如 'action'）：内容交给同名插槽 `#action`，需开启 xq-table 的 dynamicSlot（Web / 微信小程序端生效，
	 *   其余端原生不支持动态插槽名，自动回落到 #cell）。
	 */
	slot?: boolean | string
	/** 是否显示该列 */
	visible?: boolean
	/** 序号列索引换算 */
	index?: ((index: number) => number) | null
	/** 表头筛选选项；'custom' 时仅触发事件 */
	filters?: XqTableFilterOptionDef[] | 'custom'
	/** 当前筛选选中的值集合（受控） */
	filteredValue?: (string | number)[]
	/** 筛选面板是否多选，默认 true */
	filterMultiple?: boolean
	/** 自定义筛选匹配 */
	filterMethod?: ((row: XqTableRow, filterValue: (string | number)[]) => boolean) | null
}
