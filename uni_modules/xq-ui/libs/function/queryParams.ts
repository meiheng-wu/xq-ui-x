/**
 * 对象转 URL 查询参数。
 * @example queryParams({ a: 1, b: 'x' }) → '?a=1&b=x'
 */
export function queryParams(params: Record<string, unknown> | null | undefined, isPrefix: boolean = true): string {
	if (!params || typeof params !== 'object') {
		return ''
	}
	const parts: string[] = []
	Object.keys(params).forEach((key) => {
		const value = (params as Record<string, unknown>)[key]
		if (value === undefined || value === null) return
		if (Array.isArray(value)) {
			value.forEach((v) => {
				parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`)
			})
			return
		}
		if (typeof value === 'object') {
			parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(JSON.stringify(value))}`)
			return
		}
		parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
	})
	if (!parts.length) return ''
	return (isPrefix ? '?' : '') + parts.join('&')
}

export default queryParams
