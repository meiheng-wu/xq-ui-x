/**
 * 漫游式引导（Tour）类型定义。
 */

/** 气泡相对目标的位置：12 个方位（4 边 × 3 对齐）+ center 屏幕居中 */
export type XqTourPlacement =
	| 'top'
	| 'top-start'
	| 'top-end'
	| 'bottom'
	| 'bottom-start'
	| 'bottom-end'
	| 'left'
	| 'left-start'
	| 'left-end'
	| 'right'
	| 'right-start'
	| 'right-end'
	| 'center'

/** 气泡主题：default 白底 / primary 主色底 */
export type XqTourType = 'default' | 'primary'

/** 目标矩形（视口坐标，px） */
export interface XqTourRect {
	/** 距视口左边距 */
	left: number
	/** 距视口上边距 */
	top: number
	/** 宽 */
	width: number
	/** 高 */
	height: number
}

/** 遮罩配置 */
export interface XqTourMask {
	/** 遮罩颜色，空串取主题变量 --xq-mask-color */
	color?: string
	/** 遮罩追加的内联样式（字符串，键用短横线） */
	style?: string
	/** 点击遮罩是否关闭引导（默认 false） */
	clickable?: boolean
}

/** 内置按钮配置（上一步 / 下一步） */
export interface XqTourButtonProps {
	/** 按钮文字，空串取内置文案（上一步 / 下一步 / 完成） */
	text?: string
	/** xq-button 的 type */
	type?: string
	/** xq-button 的 size */
	size?: string
	/** 是否镂空 */
	plain?: boolean
	/** 是否禁用 */
	disabled?: boolean
}

/** 单个引导步骤配置（数据驱动用法） */
export interface XqTourStep {
	/**
	 * 目标：选择器字符串（如 `#save-btn` / `.toolbar`）或显式矩形；
	 * 留空时气泡居中于屏幕
	 */
	target?: string | XqTourRect
	/** 标题 */
	title?: string
	/** 描述（默认插槽有内容时忽略） */
	description?: string
	/** 气泡位置，覆盖 Tour 的同名配置 */
	placement?: XqTourPlacement
	/** 气泡主题，覆盖 Tour 的同名配置 */
	type?: XqTourType
	/** 遮罩，覆盖 Tour 的同名配置 */
	mask?: boolean | XqTourMask
	/** 是否显示箭头，覆盖 Tour 的同名配置 */
	showArrow?: boolean
	/** 是否显示关闭按钮，覆盖 Tour 的同名配置 */
	showClose?: boolean
	/** 关闭图标，覆盖 Tour 的同名配置 */
	closeIcon?: string
	/** 遮罩挖空留白（px），覆盖 Tour 的同名配置 */
	gap?: number
	/** 气泡间距（px），覆盖 Tour 的同名配置 */
	offset?: number
	/** 是否显示「上一步」按钮，覆盖 Tour 的同名配置 */
	showPrev?: boolean
	/** 上一步按钮配置 */
	prevButtonProps?: XqTourButtonProps
	/** 下一步按钮配置 */
	nextButtonProps?: XqTourButtonProps
	/** 气泡内容区追加样式 */
	contentStyle?: string
}

/** Tour 下发给气泡 / 子步骤的默认配置（步骤级配置优先） */
export interface XqTourDefaults {
	type: XqTourType
	placement: XqTourPlacement
	mask: boolean | XqTourMask
	gap: number
	offset: number
	showArrow: boolean
	showClose: boolean
	closeIcon: string
	showPrev: boolean
	width: number
	zIndex: number
	targetAreaClickable: boolean
	scrollIntoView: boolean
	prevButtonProps: XqTourButtonProps
	nextButtonProps: XqTourButtonProps
	contentStyle: string
}

/** xq-tour 向子步骤注入的上下文 */
export interface XqTourProvide {
	/** 引导是否处于打开状态 */
	isOpen: () => boolean
	/** 当前步骤索引（0 起） */
	activeIndex: () => number
	/** 已注册步骤数 */
	total: () => number
	/** 默认配置（步骤级配置优先） */
	defaults: () => XqTourDefaults
	/** 测量刷新标识：递增后气泡重新测量定位 */
	refreshKey: () => number
	/** 注册子步骤，返回分配的索引 */
	registerStep: () => number
	/** 注销子步骤 */
	unregisterStep: (index: number) => void
	/** 上一步 */
	goPrev: () => void
	/** 下一步（末步为完成） */
	goNext: () => void
	/** 关闭引导 */
	requestClose: () => void
}
