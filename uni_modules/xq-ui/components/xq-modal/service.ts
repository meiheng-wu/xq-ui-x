/**
 * Modal 事件负载与事件名（供 useModal 与 xq-modal 组件对接）。
 */
import type { ThemeType } from '../../types/global'

export interface XqModalPayload {
	/** 标题 */
	title?: string
	/** 内容 */
	content?: string
	/** 是否显示取消按钮 */
	showCancel?: boolean
	/** 是否显示确认按钮 */
	showConfirm?: boolean
	/** 确认按钮文字 */
	confirmText?: string
	/** 取消按钮文字 */
	cancelText?: string
	/** 确认按钮颜色 */
	confirmColor?: string
	/** 取消按钮颜色 */
	cancelColor?: string
	/** 确认按钮类型 */
	confirmType?: ThemeType
	/** 是否显示关闭图标 */
	closeable?: boolean
	/** 内容对齐 */
	contentAlign?: 'left' | 'center' | 'right'
	/** 是否异步关闭（确认后进入 loading，需手动 clearLoading / close） */
	asyncClose?: boolean
	/** 点击确认回调 */
	onConfirm?: () => void
	/** 点击取消回调 */
	onCancel?: () => void
	/** 关闭回调 */
	onClose?: () => void
}

export const XQ_MODAL_EVENT_SHOW = 'xq-modal-show'
export const XQ_MODAL_EVENT_HIDE = 'xq-modal-hide'
export const XQ_MODAL_EVENT_CLEAR_LOADING = 'xq-modal-clear-loading'
export const XQ_MODAL_GLOBAL_EVENT_SHOW = 'xq-modal-global-show'
export const XQ_MODAL_GLOBAL_EVENT_HIDE = 'xq-modal-global-hide'
export const XQ_MODAL_GLOBAL_EVENT_CLEAR_LOADING = 'xq-modal-global-clear-loading'

export function normalizeModalOptions(contentOrOptions: string | XqModalPayload): XqModalPayload {
	if (typeof contentOrOptions === 'string') return { content: contentOrOptions }
	return contentOrOptions || {}
}
