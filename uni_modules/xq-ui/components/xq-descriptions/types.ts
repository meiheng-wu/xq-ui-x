/**
 * 描述列表（xq-descriptions / xq-descriptions-item）共享类型。
 *
 * - 容器决定 border / column / direction / size / title / extra / label-width
 * - 子项声明 label / span / rowspan / width / min-width / align 等
 * - 子项是真实渲染组件（区别于 xq-table-column 的纯注册模式），
 *   default / label 插槽写在子项上，容器按分配结果组织行列。
 */

/** 内容对齐方式 */
export type XqDescriptionsAlign = 'left' | 'center' | 'right'

/** 列表尺寸 */
export type XqDescriptionsSize = 'large' | 'normal' | 'small'

/**
 * 子项注册快照。
 * `key` 为唯一标识（name 属性；未传时容器按索引生成），
 * 容器按 key 匹配替换（属性变化 / v-if 切换时保持顺序稳定）。
 */
export interface XqDescriptionsItemDef {
	/** 唯一标识 */
	key: string
	/** 标签文本 */
	label: string
	/** 占据的列数 */
	span: number
	/** 跨越的行数 */
	rowspan: number
	/** 单元格宽度（px / %；无 border 时包含标签与内容） */
	width: string
	/** 单元格最小宽度 */
	minWidth: string
	/** 单元格标签宽，优先级高于容器的 label-width */
	labelWidth: string
	/** 内容对齐 */
	align: XqDescriptionsAlign
	/** 标签对齐；空串跟随 align */
	labelAlign: XqDescriptionsAlign | ''
	/** 内容自定义类名 */
	className: string
	/** 标签自定义类名 */
	labelClassName: string
}

/** xq-descriptions 提供给子项的上下文（provide 'xqDescriptions') */
export interface XqDescriptionsProvide {
	/** 是否带边框 */
	border: boolean
	/** 排列方向 */
	direction: 'horizontal' | 'vertical'
	/** 每行列数 */
	column: number
	/** 尺寸档位 */
	size: XqDescriptionsSize
	/** 容器统一标签宽（空串未设置） */
	labelWidth: string
	/** 当前项是否为该行最后一格 */
	isRowEnd: (key: string) => boolean
	/** 当前项主格宽度（普通格 span/col，最后一项按 lastSpan/col 补齐） */
	widthOf: (key: string) => string
	/** 当前项根格总宽：border 横向行首含占位前导列 (colStart+span)/col，其余同 widthOf */
	rootWidthOf: (key: string) => string
	/** 格子位置：colStart 起始列、lineStart 视觉行首、rowStart/rowEnd 行首行尾、firstRow/lastRow 首末行、rowBelow 跨行是否延续到下一行（边框折叠/合并用） */
	edgeInfoOf: (key: string) => { colStart: number; lineStart: boolean; rowStart: boolean; rowEnd: boolean; firstRow: boolean; lastRow: boolean; rowBelow: boolean }
	/** 前导占位段信息：borderBottom 表示占位段需补合并大格在本行收尾的下边框 */
	spacerInfoOf: (key: string) => { borderBottom: boolean }
	/** 注册子项（挂载时调用，key 重复时替换） */
	registerItem: (item: XqDescriptionsItemDef) => void
	/** 注销子项（卸载时调用） */
	unregisterItem: (key: string) => void
}
