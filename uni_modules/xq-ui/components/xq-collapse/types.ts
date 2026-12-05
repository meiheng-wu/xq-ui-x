/**
 * 折叠面板类型定义。
 */

/** 面板项样式对象（键为驼峰或短横线 CSS 属性） */
export type XqCollapseStyleObject = Record<string, string>

/** 面板标识类型 */
export type XqCollapseName = string | number

/** 展开/收起切换前置钩子；返回 false 或 Promise.reject 阻止本次切换 */
export type XqCollapseBeforeChange = () => boolean | Promise<boolean>

/** 标题对齐方式 */
export type XqCollapseAlign = 'left' | 'center' | 'right'

/** 展开图标位置 */
export type XqCollapseIconPosition = 'left' | 'right'

/** 容器向下发的样式配置 */
export interface XqCollapseStyleConfig {
	headStyle: XqCollapseStyleObject
	bodyStyle: XqCollapseStyleObject
	itemStyle: XqCollapseStyleObject
	arrowColor: string
	hoverClass: string
}

/** xq-collapse 向子项注入的上下文（读取一律走函数，保证 props 变更实时生效） */
export interface XqCollapseProvide {
	/** 是否手风琴模式 */
	accordion: () => boolean
	/** 是否显示展开图标 */
	arrow: () => boolean
	/** 展开图标位置 */
	iconPosition: () => XqCollapseIconPosition
	/** 当前展开的 name 集合（响应式读取） */
	expanedNames: () => XqCollapseName[]
	/** 请求切换某面板（容器统一做手风琴裁决与事件派发） */
	toggle: (name: XqCollapseName) => void
	/** 挂载登记：返回顺序编号（未设 name 时用作标识） */
	registerItem: () => number
	/** 注销登记 */
	unregisterItem: (id: number) => void
	/** 登记 open 初始展开态（挂载时生效；手风琴模式下只保留第一个） */
	applyInitialOpen: (name: XqCollapseName) => void
	/** 容器下发的样式配置（实时读取） */
	styleConfig: () => XqCollapseStyleConfig
	/** 切换前置钩子 */
	beforeChange: () => XqCollapseBeforeChange | null
}

/** 面板项对外 Props（文档用） */
export interface XqCollapseItemProps {
	/** 面板标题 */
	title: string
	/** 唯一标识；不传时按挂载顺序自动编号 */
	name?: string | number
	/** 是否禁用 */
	disabled?: boolean
}

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqCollapseInstance {
	/** 切换面板展开 / 收起（手风琴模式下替换为该面板）；受 beforeChange 钩子约束 */
	toggle: (name: XqCollapseName) => Promise<void>
	/** 打开指定面板；已打开则不操作 */
	open: (name: XqCollapseName) => Promise<void>
	/** 关闭指定面板；未打开则不操作 */
	close: (name: XqCollapseName) => Promise<void>
}
