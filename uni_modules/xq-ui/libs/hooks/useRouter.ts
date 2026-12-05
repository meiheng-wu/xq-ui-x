/**
 * 路由跳转 hook。
 *
 * ```ts
 * const router = useRouter()
 * router.to('/pages/index/index', { id: 1 })
 * router.back()
 * ```
 */
import { deepMerge } from '../function/deepMerge'
import { queryParams } from '../function/queryParams'

export interface XqRouterConfig {
	type?: 'navigateTo' | 'redirectTo' | 'switchTab' | 'reLaunch' | 'navigateBack' | 'to' | 'redirect' | 'tab' | 'launch' | 'back'
	url?: string
	delta?: number
	params?: Record<string, unknown>
	animationType?: string
	animationDuration?: number
	intercept?: boolean
}

export type XqRouteIntercept = (config: XqRouterConfig, next: (pass: boolean) => void) => void

const defaultConfig: XqRouterConfig = {
	type: 'navigateTo',
	url: '',
	delta: 1,
	params: {},
	animationType: 'pop-in',
	animationDuration: 300,
	intercept: false,
}

let currentConfig: XqRouterConfig = { ...defaultConfig }
let interceptor: XqRouteIntercept | null = null

function addRootPath(url: string): string {
	return url.charAt(0) === '/' ? url : `/${url}`
}

function mixinParam(url: string, params: Record<string, unknown>): string {
	const withRoot = url ? addRootPath(url) : ''
	const query = queryParams(params)
	if (!query) return withRoot
	if (withRoot.indexOf('?') !== -1) {
		return `${withRoot}&${query.replace(/^\?/, '')}`
	}
	return `${withRoot}${query}`
}

function openPage(cfg: XqRouterConfig): void {
	const { url = '', type = '', delta = 1, animationDuration = 300 } = cfg
	switch (type) {
		case 'navigateTo':
		case 'to':
			uni.navigateTo({ url, animationDuration })
			break
		case 'redirectTo':
		case 'redirect':
			uni.redirectTo({ url })
			break
		case 'switchTab':
		case 'tab':
			uni.switchTab({ url })
			break
		case 'reLaunch':
		case 'launch':
			uni.reLaunch({ url })
			break
		case 'navigateBack':
		case 'back':
			uni.navigateBack({ delta })
			break
	}
}

/** route() 的解析结果：passed 为 false 表示被拦截器拦下、未跳转 */
export interface XqRouteResult {
	passed: boolean
}

/** 路由跳转主方法 */
export function route(options: string | XqRouterConfig = {}, params: Record<string, unknown> = {}): Promise<XqRouteResult> {
	let mergeConfig: XqRouterConfig = {}
	if (typeof options === 'string') {
		mergeConfig.url = mixinParam(options, params)
		mergeConfig.type = 'navigateTo'
	} else {
		mergeConfig = deepMerge({ ...currentConfig }, options as unknown as Record<string, unknown>) as unknown as XqRouterConfig
		// 两个参数来源都要拼进 URL：options.params 与第二个参数 params（同名以后者为准）
		mergeConfig.url = mixinParam(options.url || '', { ...(options.params || {}), ...params })
	}
	// 拦截器看到的 params 是两处合并后的完整参数
	mergeConfig.params = { ...((options as XqRouterConfig).params || {}), ...params }
	mergeConfig = deepMerge({ ...currentConfig }, mergeConfig as unknown as Record<string, unknown>) as unknown as XqRouterConfig

	const guard = interceptor
	if (guard) {
		return new Promise<XqRouteResult>((resolve) => {
			let settled = false
			const done = (passed: boolean) => {
				// 拦截器重复调用 next 只认第一次
				if (settled) return
				settled = true
				resolve({ passed })
			}
			try {
				guard(mergeConfig, (pass) => {
					if (pass) openPage(mergeConfig)
					done(pass === true)
				})
			} catch (e) {
				// 拦截器自身抛错：视为未跳转，不让异常变成未处理的 rejection
				console.error('[xq-ui] route interceptor error:', e)
				done(false)
			}
		})
	}
	openPage(mergeConfig)
	return Promise.resolve({ passed: true })
}

export function useRouter() {
	return {
		route,
		to: (url: string, params?: Record<string, unknown>) => route({ url, type: 'navigateTo' }, params || {}),
		redirect: (url: string, params?: Record<string, unknown>) => route({ url, type: 'redirectTo' }, params || {}),
		tab: (url: string, params?: Record<string, unknown>) => route({ url, type: 'switchTab' }, params || {}),
		reLaunch: (url: string, params?: Record<string, unknown>) => route({ url, type: 'reLaunch' }, params || {}),
		back: (delta: number = 1) => route({ type: 'navigateBack', delta }),
		setConfig: (cfg: Partial<XqRouterConfig>) => {
			currentConfig = deepMerge({ ...currentConfig }, cfg as unknown as Record<string, unknown>) as unknown as XqRouterConfig
		},
		getConfig: (): XqRouterConfig => ({ ...currentConfig }),
		/** 设置路由拦截器（如登录校验） */
		setInterceptor: (fn: XqRouteIntercept | null) => {
			interceptor = fn
		},
	}
}

export default useRouter
