/**
 * 表格基础组件（xq-table / xq-tr / xq-th / xq-td）共享类型。
 *
 * 组合式用法：
 * ```html
 * <xq-table border>
 *   <template #thead>
 *     <xq-tr head>
 *       <xq-th width="80" sortable sort-name="name" @sort-change="...">名称</xq-th>
 *     </xq-tr>
 *   </template>
 *   <xq-tr v-for="row in list" :key-value="row.id">
 *     <xq-td align="center">{{ row.name }}</xq-td>
 *   </xq-tr>
 * </xq-table>
 * ```
 * 表头行放 #thead 插槽（固定表头模式下渲染进独立滚动区实现吸顶）。
 * xq-table-plus（数据驱动封装）同样基于本组组件渲染。
 */

/** 文字对齐 */
export type XqTableAlign = 'left' | 'center' | 'right'

/** 排序方向：'' 表示未排序 */
export type XqTableSortOrder = 'asc' | 'desc' | ''

/** 表格类型：selection 开启多选（tr 自动补复选框列） */
export type XqTableType = '' | 'selection'

/**
 * 行数据：任意键值对象。
 * 有意保留 `any`（而非 unknown）：表格的 sortMethod / formatter / filterMethod 等业务回调
 * 需要直接按字段名读取 `row.xxx`，改成 unknown 会迫使每一处回调都做断言，是对外的破坏性变更。
 * 若需要严格类型，可用泛型收敛：`type Row = XqTableRow & { id: number; name: string }`。
 */
export type XqTableRow = Record<string, any>

/** 表头复选框三态 */
export interface XqTableHeadState {
	checked: boolean
	indeterminate: boolean
}

/** xq-table 通过 provide 下发给 tr/th 的上下文 */
export interface XqTableProvide {
	/** 是否显示纵向边框 */
	border: boolean
	/** 表格类型（selection 时 tr 渲染复选框列） */
	type: XqTableType
	/** 行键字段名（多选时用于识别行） */
	rowKey: string
	/** 行可选判断（tr 级；返回 false 的行复选框禁用且不参与全选） */
	rowSelectable: ((row: XqTableRow, rowIndex: number) => boolean) | null
	/** 行复选框是否禁用（综合 disabled 与 rowSelectable） */
	rowCheckDisabled: (tr: XqTrProvide) => boolean
	/** 注册 / 注销行（tr 挂载 / 卸载时调用，根按 data + rowKey 回填行对象） */
	registerTr: (tr: XqTrProvide) => void
	unregisterTr: (tr: XqTrProvide) => void
	/** 注册 / 注销表头单元格（排序互斥与程序化排序定位） */
	registerTh: (th: XqThProvide) => void
	unregisterTh: (th: XqThProvide) => void
	/** 行复选框变化（tr 内部调用；根负责 select / selection-change 事件） */
	setRowChecked: (tr: XqTrProvide, checked: boolean) => void
	/** 表头复选框三态（响应式对象，tr 内直接读属性建立依赖） */
	headState: XqTableHeadState
	/** 表头复选框点击（已全选则清空，否则全选） */
	toggleHeadCheckbox: () => void
	/** 供 th 排序时清空其他 th 的排序态 */
	clearOtherSort: (self: XqThProvide) => void
	/** 排序变化（th 点击后转给 xq-table emit sort-change） */
	emitSortChange: (prop: string, order: XqTableSortOrder) => void
}

/** xq-tr 暴露给 xq-table 的行上下文 */
export interface XqTrProvide {
	/** 行键值（keyValue 属性；data + rowKey 匹配行对象用） */
	keyValue: string
	/** 行禁用（disabled 属性；selectable 判断在根做） */
	disabled: boolean
	/** 行选中状态（由 xq-table 写入） */
	checked: boolean
	/** 绑定的行对象（注册时由 xq-table 按 data + rowKey 回填） */
	row: XqTableRow | null
	/** 行在 data 中的下标（注册时由 xq-table 回填，-1 表示未匹配 / 表头行） */
	rowIndex: number
}

/** xq-th 暴露给 xq-table 的表头单元格上下文 */
export interface XqThProvide {
	/** 排序字段名（sortName 属性；跨列互斥与程序化 sort 定位用） */
	sortName: string
	/** 读写排序态（xq-table 清空其他列、程序化排序时调用） */
	setSortState: (order: XqTableSortOrder) => void
}

/** xq-table 多选与排序的编程接口（ref） */
export interface XqTableBaseInstance {
	/** 切换某行选中状态，selected 为空时取反 */
	toggleRowSelection: (row: XqTableRow, selected?: boolean) => void
	/** 全选（跳过禁选行） */
	selectionAll: () => void
	/** 清空选中 */
	clearSelection: () => void
	/** 当前选中的行 */
	getSelectionRows: () => XqTableRow[]
	/** 程序化排序：定位 sortName 匹配的 th 并置为指定方向 */
	sort: (prop: string, order: XqTableSortOrder) => void
	/** 取消全部排序 */
	clearSort: () => void
}

/* ================= 声明式列（xq-table-column） ================= */

/** 声明式列表头筛选选项 */
export interface XqTableFilterOptionDef {
	/** 选项显示文字 */
	text: string
	/** 选项值 */
	value: string | number
}

/**
 * 声明式列定义。
 * 字段命名（prop / label / width / fixed / sortable / filters 等），
 * `title` 为 `label` 的等价写法。组件同时接受静态属性（如 `width="150"`，运行时为字符串，内部统一换算数值）。
 */
export interface XqTableColumnDef {
	/** 数据字段名 */
	prop?: string
	/** 表头标题 */
	label?: string
	/** 表头标题别名（与 label 等价，label 优先） */
	title?: string
	/** 特殊列：index 序号列 / selection 多选列；selection 列渲染在行首（宽度固定 48） */
	type?: string
	/** 列宽（px）；设置后不参与剩余宽度均分，全部列都设置 width 时可横向滚动。静态属性 width="150" 传入为字符串，内部换算数值 */
	width?: number | string
	/** 最小列宽（px），未设置 width 的列均分剩余宽度时生效 */
	minWidth?: number | string
	/** 固定列：true / 'left' 固定在左侧，'right' 固定在右侧（横向滚动时保持可见） */
	fixed?: boolean | string
	/**
	 * 是否开启排序：
	 * - true：组件内对 data 排序
	 * - 'custom'：仅触发 sort-change，由业务侧（通常为服务端）排序
	 */
	sortable?: boolean | string
	/** 自定义比较函数，默认按数值 / 字符串比较 */
	sortMethod?: ((a: XqTableRow, b: XqTableRow) => number) | null
	/** 自定义升序图标（xq-icon 内置名或图片地址）；不传用默认双三角 */
	sortAscIcon?: string
	/** 自定义降序图标（xq-icon 内置名或图片地址）；不传用默认双三角 */
	sortDescIcon?: string
	/** 单元格内容格式化，优先于直接取值 */
	formatter?: ((row: XqTableRow, rowIndex: number) => string) | null
	/** 文字对齐，同时作用于表头与单元格 */
	align?: string
	/** 表头单独对齐，空串时跟随 align */
	headerAlign?: string
	/** 文本最多显示行数，超出省略；0 表示不限制 */
	lines?: number | string
	/**
	 * 该列内容交给插槽渲染：
	 * - true / 'true'：内容交给静态 #cell 插槽（按 prop 分支），全端可用；
	 * - 字符串（如 'action'）：内容交给同名插槽 `#action`，需开启 xq-table 的 dynamicSlot（Web / 微信小程序端生效，
	 *   其余端原生不支持动态插槽名，自动回落到 #cell）。
	 */
	slot?: boolean | string
	/**
	 * 列禁用（默认 false）：
	 * - selection 列：整列复选框禁用（表头全选与行复选框均不可点）；
	 * - 普通列：该列单元格点击不触发 cell-click / row-click 与列级 events（展示只读，表头交互不受影响）。
	 */
	disabled?: boolean
	/** 是否显示该列 */
	visible?: boolean
	/** 序号列索引换算（如分页偏移），入参为从 0 开始的行下标 */
	index?: ((index: number) => number) | null
	/**
	 * 表头筛选选项；传入后表头显示筛选图标，点击弹出面板（复选列表 + 确定 / 重置）。
	 * 确认后触发 filter-change，组件内按「选中值任一匹配」过滤 data；设为 'custom' 时仅触发事件。
	 */
	filters?: XqTableFilterOptionDef[] | 'custom'
	/** 当前筛选选中的值集合（受控）；不传时组件内部维护 */
	filteredValue?: (string | number)[]
	/** 筛选面板是否多选，默认 true；false 时单选且点选即生效 */
	filterMultiple?: boolean
	/** 自定义筛选匹配：返回 true 表示该行在选中值下应保留。
	 * 不传时按「行值字符串等于任一选中值」匹配。
	 */
	filterMethod?: ((row: XqTableRow, filterValue: (string | number)[]) => boolean) | null
	/**
	 * 单元格文本悬浮提示（默认 false 不启用）：
	 * - true / 'true'：气泡内容取当前单元格文本；
	 * - 字符串：气泡内容取该字符串（文案自定义）。
	 * 仅文本单元格生效；Web / 小程序端用 xq-tooltip 实现，App 端降级为不显示。
	 */
	tooltip?: boolean | string
	/**
	 * 该列表头交给 #header 插槽渲染。默认未设置时跟随全局行为（父组件提供了 #header 即全列生效）；
	 * 显式 false 逐列关闭（该列渲染默认标题文本），显式 true 仅在该列生效。未提供 #header 插槽时无效果。
	 */
	thSlot?: boolean
	/** 筛选选项类型（默认 'select' 复选面板）：当前仅支持 select，预留扩展位。与 filters 二选一配置即可，filters 优先 */
	filterType?: string
	/** filters 的等价别名（filters 缺省时生效） */
	filterData?: XqTableFilterOptionDef[] | 'custom'
	/**
	 * 列级事件处理器表：键为事件名，值为对应处理器；触发时先执行列级处理器，再发组件级同名事件。
	 * 支持的键：'header-click'：(column, event) => void；'cell-click'：(row, column, rowIndex, event) => void。
	 */
	events?: Record<string, ((...args: never[]) => void) | ((...args: any[]) => void)>
}

/** xq-table 提供给 xq-table-column 的列注册器（provide 'xqTableColumnRegister'） */
export interface XqTableColumnRegister {
	/** 注册列（子组件挂载时调用；传入响应式 props，属性变化实时生效） */
	registerColumn: (col: XqTableColumnDef) => void
	/** 注销列（子组件卸载时调用） */
	unregisterColumn: (col: XqTableColumnDef) => void
}
