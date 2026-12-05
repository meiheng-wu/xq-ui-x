/**
 * HTTP 请求封装。
 *
 * ```ts
 * import { http, httpPlugin } from '@/uni_modules/xq-ui'
 * app.use(httpPlugin, { interceptor, requestConfig: { baseUrl: 'https://api.example.com' } })
 * const data = await http.get('/user/info')
 * ```
 */
import deepMerge from '../function/deepMerge'

export interface RequestMeta {
	/** 请求出错时是否弹 toast */
	toast?: boolean
	/** 请求时是否显示 loading */
	loading?: boolean
	/** 是否在拦截器中返回服务端原始数据 */
	originalData?: boolean
	[key: string]: unknown
}

export interface RequestConfig {
	baseUrl?: string
	header?: Record<string, unknown>
	method?: string
	dataType?: string
	responseType?: string
	timeout?: number
	meta?: RequestMeta
	[key: string]: unknown
}

const IGNORE_REQUEST_KEYS = ['baseUrl', 'meta']

export interface RequestInterceptor {
	request?: ((options: RequestOptions) => RequestOptions | false) | null
	response?: ((response: unknown) => unknown | false) | null
}

export interface RequestOptions {
	url: string
	header: Record<string, unknown>
	method: 'GET' | 'POST' | 'OPTIONS' | 'HEAD' | 'PUT' | 'DELETE' | 'TRACE' | 'CONNECT'
	data?: unknown
	dataType?: string
	responseType?: string
	params?: Record<string, unknown>
	complete?: (response: unknown) => void
	meta?: RequestMeta
	[key: string]: unknown
}

/** 请求被拦截器取消时 reject 的错误类型；调用方可用 `isRequestCanceled(e)` 识别后静默处理 */
export class RequestCanceledError extends Error {
	public readonly isRequestCanceled = true
	constructor(url: string) {
		super(`[xq-ui] request canceled by interceptor: ${url}`)
		this.name = 'RequestCanceledError'
	}
}

/** 是否为「拦截器取消」导致的 reject */
export function isRequestCanceled(error: unknown): boolean {
	return !!error && typeof error === 'object' && (error as { isRequestCanceled?: unknown }).isRequestCanceled === true
}

export class Request {
	public config: RequestConfig
	public interceptor: RequestInterceptor

	constructor() {
		this.config = {
			baseUrl: '',
			header: {},
			method: 'POST',
			dataType: 'json',
			responseType: 'text',
			timeout: 60000,
			meta: {
				originalData: true,
				toast: false,
				loading: false,
			},
		}
		this.interceptor = { request: null, response: null }
	}

	/** 将全局配置合并到本次请求 options 中 */
	private mergeGlobalConfigToOptions(options: RequestOptions): RequestOptions {
		const merged: RequestOptions = { ...options }
		for (const key of Object.keys(this.config)) {
			if (IGNORE_REQUEST_KEYS.includes(key)) continue
			const cfgVal = this.config[key]
			const optVal = (options as Record<string, unknown>)[key]
			if (cfgVal === undefined) continue
			if (key === 'header') {
				merged.header = deepMerge({ ...((cfgVal as object) || {}) }, (optVal as Record<string, unknown>) || {}) as Record<string, unknown>
				continue
			}
			if (typeof cfgVal === 'string' || typeof cfgVal === 'number' || typeof cfgVal === 'boolean') {
				;(merged as Record<string, unknown>)[key] = optVal !== undefined ? optVal : cfgVal
				continue
			}
			if (typeof cfgVal === 'object' && !Array.isArray(cfgVal)) {
				;(merged as Record<string, unknown>)[key] = deepMerge({ ...((cfgVal as Record<string, unknown>) || {}) }, (optVal as Record<string, unknown>) || {})
				continue
			}
			if (optVal === undefined) {
				;(merged as Record<string, unknown>)[key] = cfgVal
			}
		}
		const baseUrl = this.config.baseUrl
		if (baseUrl && merged.url && typeof merged.url === 'string' && merged.url.indexOf('http') !== 0) {
			merged.url = baseUrl + (merged.url.indexOf('/') === 0 ? merged.url : `/${merged.url}`)
		}
		if (!merged.url) merged.url = ''
		return merged
	}

	/** 设置全局默认配置 */
	setConfig(customConfig: Partial<RequestConfig>): void {
		this.config = deepMerge({ ...this.config }, customConfig as Record<string, unknown>) as RequestConfig
	}

	/** 主请求方法 */
	request<T = unknown>(options: RequestOptions): Promise<T> {
		// 浅拷贝，避免 meta / url / params 的归一化写回调用方传入的对象
		const mergedMeta: RequestMeta = {
			...(this.config.meta || {}),
			...(options.meta || {}),
		}
		const normalized: RequestOptions = {
			...options,
			meta: mergedMeta,
			url: options.url || '',
			params: options.params || {},
		}
		let merged = this.mergeGlobalConfigToOptions(normalized)

		if (this.interceptor.request) {
			const intercepted = this.interceptor.request(merged)
			if (!intercepted) {
				// 拦截器返回 false 表示取消本次请求；用可识别的错误 reject，
				// 调用方的 await / catch / finally 都能正常走完，而不是永久挂起
				return Promise.reject(new RequestCanceledError(merged.url))
			}
			merged = intercepted
		}

		return new Promise<T>((resolve, reject) => {
			merged.complete = (responseUnknown: unknown) => {
				const response = responseUnknown as { statusCode?: number; data?: unknown; config?: RequestOptions } & Record<string, unknown>
				const meta = merged.meta || this.config.meta || {}
				const originalData = meta.originalData ?? false
				response.config = merged
				if (originalData) {
					if (this.interceptor.response) {
						const res = this.interceptor.response(response)
						if (res !== false) resolve(res as T)
						else reject(response)
					} else {
						resolve(response as T)
					}
				} else {
					if (response.statusCode === 200) {
						if (this.interceptor.response) {
							const res = this.interceptor.response(response.data)
							if (res !== false) resolve(res as T)
							else reject(response.data)
						} else {
							resolve(response.data as T)
						}
					} else {
						reject(response)
					}
				}
			}
			uni.request(merged as unknown as globalThis.RequestOptions<unknown>)
		})
	}

	get<T = unknown>(url: string, data: unknown = {}, options: { header?: Record<string, unknown>; meta?: RequestMeta } = {}): Promise<T> {
		return this.request<T>({ method: 'GET', url, data, header: options.header || {}, meta: options.meta })
	}

	post<T = unknown>(url: string, data: unknown = {}, options: { header?: Record<string, unknown>; meta?: RequestMeta } = {}): Promise<T> {
		return this.request<T>({ url, method: 'POST', data, header: options.header || {}, meta: options.meta })
	}

	put<T = unknown>(url: string, data: unknown = {}, options: { header?: Record<string, unknown>; meta?: RequestMeta } = {}): Promise<T> {
		return this.request<T>({ url, method: 'PUT', data, header: options.header || {}, meta: options.meta })
	}

	delete<T = unknown>(url: string, data: unknown = {}, options: { header?: Record<string, unknown>; meta?: RequestMeta } = {}): Promise<T> {
		return this.request<T>({ url, method: 'DELETE', data, header: options.header || {}, meta: options.meta })
	}
}

export const http = new Request()

export interface HttpPluginOptions {
	requestConfig?: Partial<RequestConfig>
	interceptor?: RequestInterceptor
}

export const httpPlugin = {
	install(_app: unknown, options: HttpPluginOptions = {}) {
		if (options.interceptor) {
			const { request, response } = options.interceptor
			if (request) http.interceptor.request = request
			if (response) http.interceptor.response = response
		}
		if (options.requestConfig) {
			http.setConfig(options.requestConfig)
		}
	},
}

export default httpPlugin
