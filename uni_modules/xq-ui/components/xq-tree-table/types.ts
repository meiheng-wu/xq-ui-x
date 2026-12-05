/**
 * xq-tree-table（树形表格：树形数据与懒加载 + 级联多选）共享类型。
 *
 * 与 xq-table-plus 的关系：
 * - API 语义对齐（columns / selection / sort / row-click 等同名同义），两组件尽量统一；
 * - 列定义直接复用 xq-table-plus 的 XqTableColumn，不另立一套；
 * - 树形专属能力：defaultExpandAll / defaultExpandedRowKeys / indent / lazy / load /
 *   childrenKey / hasChildrenKey / cascade；
 * - dynamicSlot 开启后，列 slot 传字符串（如 'action'）即作为插槽名 `#action`（Web / 微信小程序端生效，
 *   其余端原生不支持动态插槽名，自动回落到静态 #cell）。
 */
import type { XqTableRow, XqTableSortOrder } from '../xq-table/types'
import type { XqTableColumn } from '../xq-table-plus/types'

export type { XqTableAlign, XqTableSortOrder, XqTableRow } from '../xq-table/types'
export type { XqTableColumn, XqTableFilterOption, XqTableColumnType } from '../xq-table-plus/types'
export type { XqTreeRowMeta } from '../../libs/function/tree-table'

/** 多选判断：返回 false 的行复选框禁用且不参与级联与全选 */
export type XqTreeTableSelectable = ((row: XqTableRow, rowIndex: number) => boolean) | null

/**
 * 懒加载方法：展开未加载节点时调用。
 * resolve(子节点数组) 完成加载；resolve([]) 表示无子节点，该节点自动变为叶子。
 */
export type XqTreeTableLoad = ((row: XqTableRow, resolve: (children: XqTableRow[]) => void) => void) | null

/** xq-tree-table 编程接口（ref） */
export interface XqTreeTableInstance {
	/** 切换某行展开状态，expanded 为空时取反 */
	toggleRowExpansion: (row: XqTableRow, expanded?: boolean) => void
	/** 全部展开（懒加载未加载节点跳过） */
	expandAll: () => void
	/** 全部收起 */
	collapseAll: () => void
	/** 切换某行选中状态（cascade 时联动后代与祖先），selected 为空时取反 */
	toggleRowSelection: (row: XqTableRow, selected?: boolean) => void
	/** 清空选中 */
	clearSelection: () => void
	/** 已全选时清空，否则选中所有可选行 */
	toggleAllSelection: () => void
	/** 当前选中的行 */
	getSelectionRows: () => XqTableRow[]
	/** 程序化排序 */
	sort: (prop: string, order: XqTableSortOrder) => void
	/** 取消排序 */
	clearSort: () => void
	/** 重新测量容器宽度（容器尺寸变化后调用） */
	resize: () => void
}
