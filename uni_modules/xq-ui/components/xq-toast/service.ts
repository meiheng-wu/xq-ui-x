/**
 * Toast 事件负载与事件名（供 useToast 与 xq-toast 组件对接）。
 */
import type { ThemeType } from '../../types/global'

export interface XqToastPayload {
	/** 提示内容 */
	title: string
	/** 图标类型 */
	type?: ThemeType | 'loading' | 'none'
	/** 显示时长（毫秒），<=0 表示常驻，需 close() 手动关闭 */
	duration?: number
	/** 位置 */
	position?: 'top' | 'center' | 'bottom'
	/** 是否显示遮罩，显示时阻止穿透点击 */
	mask?: boolean
	/** 自定义图片地址；传 false 强制不显示图标 */
	icon?: string | boolean
	/** 追加类名 */
	customClass?: string
	/** 追加内联样式 */
	customStyle?: string
	/** 层级 z-index（不传时用组件 props.zIndex，再默认 1000） */
	zIndex?: number | string
	/** duration 到期自动关闭后的回调（手动 close 不触发） */
	callback?: (() => void) | null
	/** 结束后跳转的页面地址，优先级高于 back */
	url?: string
	/** url 为 tabbar 页面时设为 true，使用 switchTab 跳转 */
	isTab?: boolean
	/** 跳转参数对象，自动拼接为 query */
	params?: Record<string, unknown> | null
	/** 结束后返回上一页（url 优先） */
	back?: boolean
	/** 常驻加载态：置 true 时切换为 loading 且不自动关闭 */
	loading?: boolean
}

export const XQ_TOAST_EVENT_SHOW = 'xq-toast-show'
export const XQ_TOAST_EVENT_HIDE = 'xq-toast-hide'
export const XQ_TOAST_GLOBAL_EVENT_SHOW = 'xq-toast-global-show'
export const XQ_TOAST_GLOBAL_EVENT_HIDE = 'xq-toast-global-hide'

export function normalizeToastOptions(titleOrOptions: string | Partial<XqToastPayload>): XqToastPayload {
	if (typeof titleOrOptions === 'string') return { title: titleOrOptions }
	return (titleOrOptions || { title: '' }) as XqToastPayload
}
