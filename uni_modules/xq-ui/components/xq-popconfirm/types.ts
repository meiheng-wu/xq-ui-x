/**
 * 气泡确认框类型定义。
 */
import type { XqTooltipInstance, XqTooltipPlacement } from '../xq-tooltip/types'

/** 弹出位置：与 xq-tooltip 一致，[方向]-[对齐位置] */
export type XqPopconfirmPlacement = XqTooltipPlacement

/** 气泡主题 */
export type XqPopconfirmEffect = 'dark' | 'light'

/**
 * 按钮类型（confirm-button-type / cancel-button-type）。
 * - 颜色类型：default / primary / success / warning / danger / info
 * - 弱化类型：text 文字按钮 / link 链接按钮
 */
export type XqPopconfirmButtonType =
	| 'default'
	| 'primary'
	| 'success'
	| 'warning'
	| 'danger'
	| 'info'
	| 'text'
	| 'link'

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqPopconfirmInstance {
	/** 内部 xq-tooltip 实例（可调用 onOpen / onClose / hide / updatePopper） */
	popperRef: { value: XqTooltipInstance | null }
	/** 隐藏气泡 */
	hide: () => void
	/** 确认（等价于点击确认按钮） */
	confirm: () => void
	/** 取消（等价于点击取消按钮） */
	cancel: () => void
}
