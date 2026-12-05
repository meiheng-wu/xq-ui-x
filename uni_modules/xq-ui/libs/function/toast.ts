/**
 * 轻提示（官方 API 封装，不需要组件实例）。
 * 需要自定义样式请用 `useToast()` + `<xq-toast />`。
 */
import type { ThemeType } from '../../types/global'

export interface XqToastFnOptions {
	title: string
	icon?: 'success' | 'error' | 'fail' | 'loading' | 'none'
	duration?: number
	position?: 'top' | 'bottom'
	image?: string
	mask?: boolean
}

function toast(options: string | XqToastFnOptions): void {
	const merged: XqToastFnOptions = typeof options === 'string' ? { title: options } : options
	uni.showToast({
		title: merged.title,
		icon: merged.icon ?? 'none',
		duration: merged.duration ?? 1500,
		position: merged.position ?? 'bottom',
		image: merged.image ?? '',
		mask: merged.mask ?? false,
	})
}

/** 主题类型 → toast 图标 */
export function type2icon(type: ThemeType | 'loading' = 'success'): 'success' | 'error' | 'none' | 'loading' {
	switch (type) {
		case 'primary':
		case 'success':
		case 'info':
		case 'warning':
			return 'success'
		case 'error':
			return 'error'
		case 'loading':
			return 'loading'
		default:
			return 'none'
	}
}

export default toast
