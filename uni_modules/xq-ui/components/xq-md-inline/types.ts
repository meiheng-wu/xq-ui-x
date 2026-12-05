/**
 * Markdown 行内节点渲染器（xq-md-inline）公共类型。
 */

import type { MdInline } from '../../libs/function/markdown'

/** xq-md-inline 的 props */
export interface XqMdInlineProps {
	/** 行内节点列表（由 parseMarkdown / parseInline 产出） */
	nodes?: MdInline[]
	/** 是否作为块级容器渲染 */
	isBlock?: boolean
	/** 当前强调上下文（bold / italic / strike），用于嵌套继承 */
	emphasis?: string
	/** 深色背景场景（如全屏查看器）：文字 / 代码 / 链接改为深底配色 */
	dark?: boolean
}

/** link / image 事件参数：链接或图片地址 */
export type XqMdInlineUrlEvent = string
