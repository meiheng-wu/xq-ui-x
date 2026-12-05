/**
 * 文字提示类型定义。
 */

/** 气泡出现的位置：[方向]-[对齐位置]，方向 top / left / right / bottom，对齐 start / end / 默认居中 */
export type XqTooltipPlacement =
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

/** 气泡主题 */
export type XqTooltipEffect = 'dark' | 'light'

/**
 * 触发方式。
 * - hover：桌面端鼠标悬停显示 / 移开隐藏；触屏端（App / 小程序）长按显示、松手隐藏
 * - contextmenu：桌面端右键；触屏端长按显示、松手隐藏
 * - focus：按下显示、松手隐藏
 * - click：点按切换（默认关闭，必须显式传 trigger="click" 才有）
 */
export type XqTooltipTrigger = 'hover' | 'click' | 'focus' | 'contextmenu'

/** 显示 / 隐藏事件的触发原因 */
export type XqTooltipTriggerReason = 'hover' | 'click' | 'focus' | 'contextmenu' | 'manual' | 'auto-close' | 'outside' | 'disabled' | 'visible-prop'

/** 定位方向（始终等于 placement 的主轴方向，不翻转到对侧） */
export type XqTooltipSide = 'top' | 'bottom' | 'left' | 'right'

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqTooltipInstance {
	/** 手动显示（reason 默认 manual） */
	onOpen: (reason?: XqTooltipTriggerReason) => void
	/** 手动隐藏（reason 默认 manual） */
	onClose: (reason?: XqTooltipTriggerReason) => void
	/** 立即隐藏（无视延迟） */
	hide: () => void
	/** 重新计算定位（内容尺寸变化后调用） */
	updatePopper: () => void
}
