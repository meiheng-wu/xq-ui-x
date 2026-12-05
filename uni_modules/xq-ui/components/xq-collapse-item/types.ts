/**
 * 折叠面板项（xq-collapse-item）公共类型。
 */

import type { XqCollapseAlign, XqCollapseName, XqCollapseStyleObject } from '../xq-collapse/types'

export type { XqCollapseAlign, XqCollapseName, XqCollapseStyleObject }

/** xq-collapse-item 的 props */
export interface XqCollapseItemProps {
	/** 面板标题 */
	title?: string
	/** 唯一标识；不传时按 name > index > 挂载顺序编号取值 */
	name?: string | number
	/** 标题对齐方式 */
	align?: XqCollapseAlign
	/** 是否禁用（不可展开 / 收起） */
	disabled?: boolean
	/** 初始是否展开（仅挂载时生效） */
	open?: boolean
	/** 展开且隐藏箭头时叠加到标题上的激活样式对象 */
	activeStyle?: XqCollapseStyleObject
	/** 自定义图标名（xq-icon 内置图标名），展开时旋转 180°，优先于内置箭头 */
	icon?: string
	/** 事件回调标识：标识哪个面板被点击 */
	index?: string | number
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}

/** change 事件参数 */
export interface XqCollapseItemChange {
	/** 面板标识 */
	index: string | number
	/** 面板名称 */
	name: XqCollapseName
	/** 当前是否展开 */
	show: boolean
}
