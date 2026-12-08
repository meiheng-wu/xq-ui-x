/**
 * xq-table-plus（数据驱动表格，二次封装 xq-table 组合组件）类型定义。
 */

import type { XqTableAlign, XqTableSortOrder, XqTableRow } from '../xq-table/types'
import type { XqPaginationSize } from '../xq-pagination/types'

export type { XqTableAlign, XqTableSortOrder, XqTableRow }

/** 特殊列类型：index 序号列 / selection 多选列 */
export type XqTableColumnType = 'index' | 'selection'

/** 表头筛选选项 */
export interface XqTableFilterOption {
	/** 选项显示文字 */
	text: string
	/** 选项值 */
	value: string | number
}

/**
 * 列定义。
 * 字段命名（prop / label / width / sortable / filters 等），
 * `title` 与 `label` 互为等价写法（title 优先），均缺省时表头显示空串。
 */
export interface XqTableColumn {
	/** 数据字段名 */
	prop?: string
	/** 数据字段名别名（与 prop 等价，prop 优先） */
	key?: string
	/** 表头标题（优先） */
	title?: string
	/** 表头标题（title 的等价别名，title 缺省时生效） */
	label?: string
	/** 特殊列：序号列 / 多选列，不传为普通数据列 */
	type?: XqTableColumnType
	/** 列宽（px）；设置后不参与剩余宽度均分，全部列都设置 width 时可横向滚动 */
	width?: number
	/** 最小列宽（px），未设置 width 的列均分剩余宽度时生效 */
	minWidth?: number
	/** 文字对齐，同时作用于表头与单元格 */
	align?: XqTableAlign
	/** 表头单独对齐，空串时跟随 align */
	thAlign?: XqTableAlign | ''
	/** 单元格单独对齐，空串时跟随 align */
	tdAlign?: XqTableAlign | ''
	/**
	 * 是否开启排序：
	 * - true：组件内对 data 排序
	 * - 'custom'：仅触发 sort-change，由业务侧（通常为服务端）排序
	 */
	sortable?: boolean | 'custom'
	/** 自定义比较函数，默认按数值 / 字符串比较 */
	sortMethod?: ((a: XqTableRow, b: XqTableRow) => number) | null
	/** 自定义升序图标（xq-icon 内置名或图片地址）；不传用默认双三角 */
	sortAscIcon?: string
	/** 自定义降序图标（xq-icon 内置名或图片地址）；不传用默认双三角 */
	sortDescIcon?: string
	/** 单元格内容格式化，优先于直接取值 */
	formatter?: ((row: XqTableRow, rowIndex: number) => string) | null
	/** 文本最多显示行数，超出省略；0 表示不限制 */
	lines?: number
	/**
	 * 单元格文本悬浮提示（默认 false 不启用）：
	 * - true：气泡内容取当前单元格文本；
	 * - 字符串：气泡内容取该字符串（文案自定义）。
	 * 仅文本单元格生效；Web / 小程序端用 xq-tooltip 实现，App 端降级为不显示。
	 */
	tooltip?: boolean | string
	/**
	 * 该列表头是否交给 #header 插槽渲染。默认未设置时跟随全局行为（父组件提供了 #header 即全列生效）；
	 * 显式 false 逐列关闭（该列渲染默认标题文本），显式 true 仅在该列生效。未提供 #header 插槽时无效果。
	 */
	thSlot?: boolean
	/**
	 * 该列内容交给插槽渲染：
	 * - true：内容交给静态 #cell 插槽（按 column.prop 分支），全端可用；
	 * - 字符串（如 'action'）：内容交给同名插槽 `#action`，需开启组件的 dynamicSlot（Web / 微信小程序端生效，
	 *   其余端原生不支持动态插槽名，自动回落到 #cell）。
	 */
	slot?: boolean | string
	/**
	 * 列禁用（默认 false）：
	 * - selection 列：整列复选框禁用（表头全选与行复选框均不可点）；
	 * - 普通列：该列单元格点击不触发 cell-click / row-click 与列级 events（展示只读，表头交互不受影响）。
	 */
	disabled?: boolean
	/**
	 * 是否显示该列（默认 true）。
	 * 作为初始值参与列显隐：受控 visibleColumnKeys 时以 keys 为准；列设置面板勾选 / showColumn / hideColumn
	 * 操作的是组件内部的隐藏集合，visible=false 的列在非受控时始终隐藏，可用 resetColumns 以外的
	 * showColumn(key) 单独唤回。
	 */
	visible?: boolean
	/** 序号列索引换算（如分页偏移），入参为从 0 开始的行下标 */
	index?: ((index: number) => number) | null
	/**
	 * 列级事件处理器表：键为事件名，值为对应处理器；触发时先执行列级处理器，再发组件级同名事件。
	 * 支持的键：
	 * - 'header-click'：(column, event) => void，点击该列表头时触发；
	 * - 'cell-click'：(row, column, rowIndex, event) => void，点击该列单元格时触发；
	 * - 'filter-click'：(column) => void，点击该列表头筛选图标时触发（仅 xq-tree-table 有面板外事件）。
	 */
	events?: Record<string, ((...args: never[]) => void) | ((...args: any[]) => void)>
	/**
	 * 表头筛选选项；传入后表头显示筛选图标，点击弹出面板（复选列表 + 确定 / 重置）。
	 * 确认后触发 filter-change，组件内按「选中值任一匹配」过滤 data；设为 'custom' 时仅触发事件。
	 */
	filters?: XqTableFilterOption[] | 'custom'
	/**
	 * 筛选选项类型（默认 'select' 复选面板）：当前仅支持 select，预留扩展位。
	 * 与 filters 二选一配置即可，filters 优先。
	 */
	filterType?: string
	/** filters 的等价别名（filters 缺省时生效） */
	filterData?: XqTableFilterOption[] | 'custom'
	/** 当前筛选选中的值集合（受控）；不传时组件内部维护 */
	filteredValue?: (string | number)[]
	/** 筛选面板是否多选，默认 true；false 时单选且点选即生效 */
	filterMultiple?: boolean
	/**
	 * 自定义筛选匹配：返回 true 表示该行在选中值下应保留。
	 * 不传时按「行值字符串等于任一选中值」匹配。
	 */
	filterMethod?: ((row: XqTableRow, filterValue: (string | number)[]) => boolean) | null
}

/** 行可选判断：返回 false 的行复选框禁用 */
export type XqTableSelectable = ((row: XqTableRow, rowIndex: number) => boolean) | null

/**
 * xq-table-plus 集成分页配置（pagination 传对象时的形状）。
 * 字段与 xq-pagination 同名同义，原样透传；全部可选。
 * total / pageCount 都未传时，total 缺省取 data 长度。
 */
export interface XqTablePaginationConfig {
	/** 分页大小：large-40px / default-32px / small-24px */
	size?: XqPaginationSize
	/** 是否为分页按钮添加背景色 */
	background?: boolean
	/** 每页显示条目个数（v-model:page-size）；不传时用 defaultPageSize 并内部自管 */
	pageSize?: number
	/** 每页默认的条目个数（非受控时的初始值） */
	defaultPageSize?: number
	/** 总条目数，与 pageCount 二选一；两者都传时优先用 total */
	total?: number
	/** 总页数，与 total 二选一；要支持 page-sizes 更改需使用 total */
	pageCount?: number
	/** 最大页码按钮数，5-21 的奇数，超过会折叠出省略号 */
	pagerCount?: number
	/** 当前页数（v-model:current-page）；不传时用 defaultCurrentPage 并内部自管 */
	currentPage?: number
	/** 当前页数的默认初始值（非受控时的初始值） */
	defaultCurrentPage?: number
	/** 组件布局，子组件名用逗号分隔：prev / pager / next / jumper / sizes / total / slot / ->（其后元素靠右） */
	layout?: string
	/** 每页显示个数选择器的选项设置 */
	pageSizes?: number[]
	/** sizes 选项自定义文案，与 pageSizes 一一对应；缺省用内置「N 条/页」 */
	sizeLabels?: string[]
	/** 替代图标显示的上一页文字 */
	prevText?: string
	/** 替代图标显示的下一页文字 */
	nextText?: string
	/** 是否禁用分页 */
	disabled?: boolean
	/** 只有一页时是否隐藏 */
	hideOnSinglePage?: boolean
	/** 追加到分页根节点的类名 */
	customClass?: string
	/** 追加到分页根节点的内联样式 */
	customStyle?: string
}

/** 兼容别名：与 XqTablePaginationConfig 等价 */
export type XqTablePaginationProps = XqTablePaginationConfig

/**
 * 树形模式 props（tree=true 时生效）。
 * xq-table-plus 开启 tree 后内部复用 xq-tree-table，以下字段与独立组件同名同义；
 * 独立组件 xq-tree-table 自身的 props 定义见其 types.ts。
 */
export interface XqTablePlusTreeProps {
	/** 树形表格模式：内部复用 xq-tree-table，data 需含 children 层级；开启后 rowKey 必传 */
	tree?: boolean
	/** 树形模式多选级联：勾父带子、子全勾父自动勾、部分勾父半选 */
	cascade?: boolean
	/** 树形模式默认展开全部（懒加载未加载节点除外） */
	defaultExpandAll?: boolean
	/** 树形模式默认展开的行键 */
	defaultExpandedRowKeys?: (string | number)[]
	/** 树形模式每级缩进（px） */
	indent?: number
	/** 树形模式懒加载开关：展开未加载节点时调用 load */
	lazy?: boolean
	/** 树形模式懒加载方法：load(row, resolve)，resolve([]) 表示无子节点 */
	load?: ((row: XqTableRow, resolve: (children: XqTableRow[]) => void) => void) | null
	/** 树形模式子节点字段名 */
	childrenKey?: string
	/** 树形模式「有子节点待加载」标记字段名（配合 lazy） */
	hasChildrenKey?: string
}

/** 组件实例（ref）暴露的方法 */
export interface XqTablePlusInstance {
	/** 切换某行选中状态，selected 为空时取反 */
	toggleRowSelection: (row: XqTableRow, selected?: boolean) => void
	/** 清空选中 */
	clearSelection: () => void
	/** 已全选时清空，否则选中所有可选行 */
	toggleAllSelection: () => void
	/** 当前选中的行 */
	getSelectionRows: () => XqTableRow[]
	/** 手动排序 */
	sort: (prop: string, order: XqTableSortOrder) => void
	/** 取消排序 */
	clearSort: () => void
	/** 重新测量容器宽度（容器尺寸变化后调用） */
	resize: () => void
	/** 当前生效的筛选（prop → 选中值列表） */
	getFilters: () => Record<string, (string | number)[]>
	/** 清空全部筛选 */
	clearFilters: () => void
	/** 树形模式：切换某行展开状态，expanded 为空时取反（非 tree 模式调用无效并告警） */
	toggleRowExpansion: (row: XqTableRow, expanded?: boolean) => void
	/** 树形模式：全部展开（懒加载未加载节点跳过） */
	expandAll: () => void
	/** 树形模式：全部收起 */
	collapseAll: () => void
	/** 显示某列（key 为 prop，缺省时取 key 字段） */
	showColumn: (key: string) => void
	/** 隐藏某列；隐藏后会一列不剩时忽略 */
	hideColumn: (key: string) => void
	/** 恢复全部列显示（清除内部隐藏集合；列自身 visible=false 的仍保持隐藏） */
	resetColumns: () => void
	/** 当前可见的列定义 */
	getVisibleColumns: () => XqTableColumn[]
	/** 当前可见列的 key 列表 */
	getVisibleColumnKeys: () => string[]
}
