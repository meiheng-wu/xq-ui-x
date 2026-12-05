/**
 * Modal 函数式调用。
 *
 * 需要页面 / 应用中至少存在一个 `<xq-modal global />` 实例承接事件；
 * 没有实例时自动回退到官方 `uni.showModal`，返回 Promise<boolean>。
 *
 * ```ts
 * const modal = useModal()
 * modal.alert({ content: '提交成功' })
 * const ok = await modal.confirm({ content: '确定删除吗？' })
 * if (ok) { ... }
 * ```
 */
import {
	XQ_MODAL_EVENT_CLEAR_LOADING,
	XQ_MODAL_EVENT_HIDE,
	XQ_MODAL_EVENT_SHOW,
	XQ_MODAL_GLOBAL_EVENT_CLEAR_LOADING,
	XQ_MODAL_GLOBAL_EVENT_HIDE,
	XQ_MODAL_GLOBAL_EVENT_SHOW,
	normalizeModalOptions,
	type XqModalPayload,
} from '../../components/xq-modal/service'
import { mitt } from '../util/emitter'
import { t } from './useLocale'

export type XqUseModalOptions = XqModalPayload

export interface XqUseModal {
	/** 显示（仅确认按钮，options 可覆盖 showCancel） */
	show: (contentOrOptions: string | XqUseModalOptions) => void
	/** alert 提示（强制仅确认按钮，与 confirm 对应） */
	alert: (contentOrOptions: string | XqUseModalOptions) => void
	/** 显示（确认 + 取消） */
	confirm: (contentOrOptions: string | XqUseModalOptions) => void
	/** 关闭 */
	close: () => void
	/** 清除 loading */
	clearLoading: () => void
	/**
	 * Promise 版 confirm：确定 resolve(true)，取消 resolve(false)。
	 * 没有组件实例时走官方 API。
	 */
	confirmAsync: (contentOrOptions: string | XqUseModalOptions) => Promise<boolean>
	/** Promise 版 alert */
	alertAsync: (contentOrOptions: string | XqUseModalOptions) => Promise<boolean>
}

let instanceCount = 0
export function registerModalInstance(delta: number) {
	instanceCount += delta
	if (instanceCount < 0) instanceCount = 0
}
function hasInstance(): boolean {
	return instanceCount > 0
}

function fallbackConfirm(options: XqUseModalOptions, showCancel: boolean): Promise<boolean> {
	return new Promise<boolean>((resolve) => {
		uni.showModal({
			title: options.title ?? t('xqModal.title'),
			content: options.content ?? '',
			showCancel,
			confirmText: options.confirmText ?? t('xqModal.confirmText'),
			cancelText: options.cancelText ?? t('xqModal.cancelText'),
			confirmColor: options.confirmColor ?? '',
			success: (res) => {
				if (showCancel) {
					resolve(res.confirm === true)
				} else {
					resolve(true)
				}
			},
			fail: () => resolve(false),
		})
	})
}

export function useModal(): XqUseModal {
	const emitShow = (payload: XqUseModalOptions) => {
		if (hasInstance()) {
			mitt().emit(XQ_MODAL_GLOBAL_EVENT_SHOW, payload)
		} else {
			fallbackConfirm(payload, payload.showCancel !== false)
		}
	}

	const show = (v: string | XqUseModalOptions) => {
		const options = normalizeModalOptions(v)
		emitShow({ ...options, showCancel: options.showCancel ?? false })
	}
	const alert = (v: string | XqUseModalOptions) => {
		const options = normalizeModalOptions(v)
		emitShow({ ...options, showCancel: false })
	}
	const confirm = (v: string | XqUseModalOptions) => {
		const options = normalizeModalOptions(v)
		emitShow({ ...options, showCancel: options.showCancel ?? true })
	}

	const confirmAsync = (v: string | XqUseModalOptions): Promise<boolean> => {
		const options = normalizeModalOptions(v)
		if (!hasInstance()) {
			return fallbackConfirm(options, options.showCancel !== false)
		}
		return new Promise<boolean>((resolve) => {
			const off = mitt().once('xq-modal-result', (result: boolean) => {
				resolve(result)
			})
			emitShow({
				...options,
				showCancel: options.showCancel ?? true,
				onConfirm: () => {
					off()
					resolve(true)
				},
				onCancel: () => {
					off()
					resolve(false)
				},
			})
		})
	}

	return {
		show,
		alert,
		confirm,
		close: () => {
			if (hasInstance()) mitt().emit(XQ_MODAL_GLOBAL_EVENT_HIDE)
		},
		clearLoading: () => {
			if (hasInstance()) mitt().emit(XQ_MODAL_GLOBAL_EVENT_CLEAR_LOADING)
		},
		confirmAsync,
		alertAsync: (v) => {
			const options = normalizeModalOptions(v)
			if (!hasInstance()) return fallbackConfirm(options, false)
			return new Promise<boolean>((resolve) => {
				emitShow({
					...options,
					showCancel: false,
					onConfirm: () => resolve(true),
					onCancel: () => resolve(false),
				})
			})
		},
	}
}

export default useModal
