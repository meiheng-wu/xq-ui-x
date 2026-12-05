/**
 * HTTP 公共配置与拦截器示例（对标 starter 的 http.interceptor.ts）。
 *
 * 业务侧用法：
 * ```ts
 * import { get, post } from '@/common/http.interceptor'
 * const data = await get<UserInfo>('/user/info')
 * ```
 */
import { http } from '@/uni_modules/xq-ui'

/** 换成你的后端地址；demo 页用 httpbin.org 演示 */
export const BASE_URL = 'https://httpbin.org'

/** 全局默认配置：超时 15s，响应拦截器拿到原始 response（含 statusCode） */
http.setConfig({
	baseUrl: BASE_URL,
	timeout: 15000,
	method: 'GET',
	meta: {
		originalData: true,
		toast: false,
		loading: false,
	},
})

/** 请求拦截器：注入 token、埋点等；返回 false 可取消本次请求 */
http.interceptor.request = (options) => {
	// 示例：从 store 读 token 时避免循环依赖，这里直接读 storage
	const token = uni.getStorageSync('xq-pinia:user')
	let headerToken = ''
	if (token && typeof token === 'string') {
		try {
			const parsed = JSON.parse(token) as { token?: string }
			headerToken = parsed.token || ''
		} catch (e) {
			headerToken = ''
		}
	}
	options.header = { ...(options.header || {}), 'X-Token': headerToken }
	return options
}

/** 响应拦截器：非 2xx 统一抛错，2xx 返回原始 response */
http.interceptor.response = (response) => {
	const res = response as { statusCode?: number }
	if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
		return response
	}
	return false
}

/** 泛型 GET */
export function get<T = unknown>(url: string, data: Record<string, unknown> = {}): Promise<T> {
	return http.request<T>({ url, method: 'GET', data, header: {} })
}

/** 泛型 POST */
export function post<T = unknown>(url: string, data: Record<string, unknown> = {}): Promise<T> {
	return http.request<T>({ url, method: 'POST', data, header: {} })
}

export default http
