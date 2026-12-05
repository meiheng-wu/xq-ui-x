/**
 * Toast 函数式调用。
 *
 * 需要页面 / 应用中至少存在一个 `<xq-toast global />` 或 `<xq-toast page />` 实例承接事件。
 * 如果没有实例，自动回退到官方 `uni.showToast`，保证任何场景都能用。
 *
 * ```ts
 * const toast = useToast()
 * toast.show('提交成功')
 * toast.success({ title: '操作成功', duration: 2000 })
 * toast.loading('加载中')   // 常驻，需 close()
 * toast.show({ title: '成功', url: '/pages/index/about', params: { id: 1 } }) // 结束后跳转
 * toast.show({ title: '返回', back: true })   // 结束后返回上一页
 * toast.show({ title: '完成', callback: () => {} }) // duration 到期回调
 * ```
 */
import {
	XQ_TOAST_EVENT_HIDE,
	XQ_TOAST_EVENT_SHOW,
	XQ_TOAST_GLOBAL_EVENT_HIDE,
	XQ_TOAST_GLOBAL_EVENT_SHOW,
	normalizeToastOptions,
	type XqToastPayload,
} from '../../components/xq-toast/service'
import { mitt } from '../util/emitter'

export type XqUseToastOptions = XqToastPayload

export interface XqUseToast {
	show: (titleOrOptions: string | XqUseToastOptions) => void
	close: () => void
	success: (titleOrOptions: string | XqUseToastOptions) => void
	error: (titleOrOptions: string | XqUseToastOptions) => void
	warning: (titleOrOptions: string | XqUseToastOptions) => void
	info: (titleOrOptions: string | XqUseToastOptions) => void
	primary: (titleOrOptions: string | XqUseToastOptions) => void
	loading: (titleOrOptions: string | XqUseToastOptions) => void
}

export type XqUseToastConfig = {
	/** 是否使用全局 `<xq-toast global />`，默认 true */
	global?: boolean
}

/** 是否已有 xq-toast 实例注册（由组件挂载时 +1 / 卸载时 -1） */
let instanceCount = 0
export function registerToastInstance(delta: number) {
	instanceCount += delta
	if (instanceCount < 0) instanceCount = 0
}
function hasInstance(): boolean {
	return instanceCount > 0
}

/** 官方 API 兜底 */
function fallbackShow(options: XqUseToastOptions) {
	const isLoading = options.loading === true || options.type === 'loading'
	// 官方 icon 仅支持 success / error / fail / loading / none，其余主题归一为 none
	const rawIcon = isLoading ? 'loading' : options.type
	const icon = rawIcon === 'success' || rawIcon === 'error' ? rawIcon : 'none'
	uni.showToast({
		title: options.title,
		icon: icon as 'success' | 'error' | 'fail' | 'loading' | 'none',
		duration: options.duration !== undefined && options.duration <= 0 ? 10000 : options.duration ?? 1500,
		position: options.position === 'top' ? 'top' : 'bottom',
	})
	// 官方 API 无组件级定时器，按时长自行收尾（callback / url / back）
	if (typeof options.callback === 'function' || (options.url !== undefined && options.url !== '') || options.back) {
		const wait = options.duration !== undefined && options.duration <= 0 ? 10000 : options.duration ?? 1500
		setTimeout(() => {
			timeEndFallback(options)
		}, wait)
	}
}

/** 官方 API 兜底的收尾逻辑，与组件 timeEnd 行为一致 */
function timeEndFallback(options: XqUseToastOptions) {
	if (typeof options.callback === 'function') {
		options.callback()
	}
	if (options.url !== undefined && options.url !== '') {
		const url = options.url.charAt(0) === '/' ? options.url : `/${options.url}`
		if (options.isTab) {
			uni.switchTab({ url })
		} else {
			uni.navigateTo({ url })
		}
	} else if (options.back) {
		uni.navigateBack({ delta: 1 })
	}
}

export function useToast(config: XqUseToastConfig = { global: true }): XqUseToast {
	const isGlobal = config.global !== false
	const showEvent = isGlobal ? XQ_TOAST_GLOBAL_EVENT_SHOW : XQ_TOAST_EVENT_SHOW
	const hideEvent = isGlobal ? XQ_TOAST_GLOBAL_EVENT_HIDE : XQ_TOAST_EVENT_HIDE

	const emitShow = (payload: XqUseToastOptions) => {
		if (hasInstance()) {
			mitt().emit(showEvent, payload)
		} else {
			fallbackShow(payload)
		}
	}
	const emitHide = () => {
		if (hasInstance()) {
			mitt().emit(hideEvent)
		} else {
			uni.hideToast()
		}
	}

	const show = (v: string | XqUseToastOptions) => emitShow(normalizeToastOptions(v))
	const withType = (type: XqUseToastOptions['type'], v: string | XqUseToastOptions) => {
		const options = normalizeToastOptions(v)
		emitShow({ ...options, type })
	}

	return {
		show,
		close: emitHide,
		success: (v) => withType('success', v),
		error: (v) => withType('error', v),
		warning: (v) => withType('warning', v),
		info: (v) => withType('info', v),
		primary: (v) => withType('primary', v),
		loading: (v) => {
			const options = normalizeToastOptions(v)
			emitShow({ ...options, type: 'loading', duration: options.duration ?? 0 })
		},
	}
}

export default useToast
