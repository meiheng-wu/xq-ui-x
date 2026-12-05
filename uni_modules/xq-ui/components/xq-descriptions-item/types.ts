/**
 * 描述列表项（xq-descriptions-item）公共类型。
 */

import type { XqDescriptionsAlign } from '../xq-descriptions/types'

export type { XqDescriptionsAlign }

/** xq-descriptions-item 的 props */
export interface XqDescriptionsItemProps {
	/** 标签文本 */
	label?: string
	/** 占据的列数（超出当行剩余列时截断） */
	span?: number | string
	/** 跨越的行数 */
	rowspan?: number | string
	/** 单元格宽度（无 border 时包含标签与内容） */
	width?: string | number
	/** 单元格最小宽度，剩余宽度按比例分配给设置了 min-width 的列 */
	minWidth?: string | number
	/** 单元格标签宽；未设置时与容器 label-width 相同，优先级高于容器 */
	labelWidth?: string | number
	/** 内容对齐方式（无 border 时对标签和内容均生效） */
	align?: XqDescriptionsAlign
	/** 标签对齐方式；不设置时使用内容对齐 */
	labelAlign?: XqDescriptionsAlign | ''
	/** 内容自定义类名 */
	className?: string
	/** 标签自定义类名 */
	labelClassName?: string
	/** 唯一标识；不传自动生成 */
	name?: string | number
}
