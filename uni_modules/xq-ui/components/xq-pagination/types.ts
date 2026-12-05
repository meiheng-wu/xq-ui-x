/**
 * 分页器类型定义。
 */

/** 分页尺寸档位：large 40px / default 32px / small 24px */
export type XqPaginationSize = 'large' | 'default' | 'small'

/** layout 布局片段：prev 上一页 / pager 页码 / next 下一页 / jumper 跳页 / total 总条数 / sizes 每页条数选择器 / slot 自定义内容 / -> 右对齐分隔符 */
export type XqPaginationLayoutItem =
	| 'prev'
	| 'pager'
	| 'next'
	| 'jumper'
	| 'total'
	| 'sizes'
	| 'slot'
	| '->'

/** 页码渲染项：数字页 / 折叠省略号 */
export interface XqPaginationPagerItem {
	/** page-数字页；prev-ellipsis-向前折叠（…指向首页方向）；next-ellipsis-向后折叠 */
	type: 'page' | 'prev-ellipsis' | 'next-ellipsis'
	/** 数字页码（type 为 page 时有效） */
	page: number
}

/** sizes 面板选项 */
export interface XqPaginationSizeOption {
	/** 每页条数 */
	value: number
	/** 显示文案，缺省自动生成（内置文案「N 条/页」） */
	label?: string
}

/** layout 渲染节点（组件内部拍平用） */
export interface XqPaginationRenderNode {
	/** 节点 key */
	key: string
	/** 渲染类型 */
	kind: 'prev' | 'next' | 'page' | 'ellipsis' | 'jumper' | 'sizes' | 'total' | 'slot'
	/** 数字页码（kind 为 page 时有效） */
	page: number
}
