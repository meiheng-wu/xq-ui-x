/** 树节点数据：字段名可通过 props 配置映射 */
export interface XqTreeData {
	[key: string]: unknown
}

/** 节点唯一标识 */
export type XqTreeKey = string | number

/**
 * 节点字段映射（props 配置）。
 * uvue 不支持渲染函数，字段统一按「字符串字段名」取值。
 */
export interface XqTreePropsConfig {
	/** 节点显示文本字段名，默认 label */
	label?: string
	/** 子节点数组字段名，默认 children */
	children?: string
	/** 节点是否禁用字段名，默认 disabled */
	disabled?: string
	/** 节点是否叶子（仅 lazy 生效）字段名，默认 isLeaf */
	isLeaf?: string
	/** 节点自定义类名字段名，默认 class */
	class?: string
}

/** 暴露给插槽与事件的节点对象 */
export interface XqTreeNode {
	/** 节点唯一标识 */
	key: XqTreeKey
	/** 节点显示文本 */
	label: string
	/** 层级，根节点为 0 */
	level: number
	/** 节点原始数据 */
	data: XqTreeData
	/** 父节点 key，根节点为 null */
	parentKey: XqTreeKey | null
	/** 是否有子节点（lazy 未加载时视为有） */
	hasChildren: boolean
	/** 是否叶子节点 */
	isLeaf: boolean
	/** 是否禁用 */
	disabled: boolean
	/** 是否展开 */
	expanded: boolean
	/** 是否勾选 */
	checked: boolean
	/** 是否半选 */
	indeterminate: boolean
	/** 是否正在懒加载 */
	loading: boolean
	/** 直接子节点 key 数组 */
	childKeys: XqTreeKey[]
	/** props.class 映射出的自定义类名 */
	className: string
}

/** check 事件的勾选状态对象 */
export interface XqTreeCheckInfo {
	checkedKeys: XqTreeKey[]
	checkedNodes: XqTreeData[]
	halfCheckedKeys: XqTreeKey[]
	halfCheckedNodes: XqTreeData[]
}

/** 懒加载回调：resolve 传入子节点数据，传入空数组表示该节点无子节点 */
export type XqTreeLoadFunction = (node: XqTreeNode, resolve: (data: XqTreeData[]) => void) => void

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqTreeInstance {
	filter: (value: string) => void
	getCheckedKeys: (leafOnly?: boolean) => XqTreeKey[]
	getCheckedNodes: (leafOnly?: boolean, includeHalfChecked?: boolean) => XqTreeData[]
	getHalfCheckedKeys: () => XqTreeKey[]
	getHalfCheckedNodes: () => XqTreeData[]
	setCheckedKeys: (keys: XqTreeKey[], leafOnly?: boolean) => void
	setCheckedNodes: (nodes: XqTreeData[], leafOnly?: boolean) => void
	setChecked: (dataOrKey: XqTreeData | XqTreeKey, checked: boolean, deep?: boolean) => void
	getNode: (dataOrKey: XqTreeData | XqTreeKey) => XqTreeNode | null
	getCurrentKey: () => XqTreeKey | null
	getCurrentNode: () => XqTreeNode | null
	setCurrentKey: (key: XqTreeKey | null, shouldAutoExpandParent?: boolean) => void
	setCurrentNode: (node: XqTreeData | XqTreeKey | XqTreeNode, shouldAutoExpandParent?: boolean) => void
	remove: (dataOrKey: XqTreeData | XqTreeKey) => void
	append: (data: XqTreeData, parentNode?: XqTreeData | XqTreeKey | XqTreeNode | null) => void
	insertBefore: (data: XqTreeData, refNode: XqTreeData | XqTreeKey | XqTreeNode) => void
	insertAfter: (data: XqTreeData, refNode: XqTreeData | XqTreeKey | XqTreeNode) => void
	updateKeyChildren: (key: XqTreeKey, data: XqTreeData[]) => void
}
