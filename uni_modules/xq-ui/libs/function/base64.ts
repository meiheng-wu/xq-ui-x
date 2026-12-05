/**
 * base64 / Data URL 处理（纯 TS，无平台依赖）。
 *
 * - Web 端用 atob；App / 小程序端用 uni.arrayBufferToBase64 / 手写解码。
 * - 解码实现为手写查表，保证五端一致（不依赖平台是否提供 atob）。
 */

/** Data URL 解析结果 */
export interface DataUrlParts {
	/** 是否为 Data URL */
	isDataUrl: boolean
	/** mime，如 image/png */
	mime: string
	/** Data URL 声明的扩展名（image/png → png），识别不出为空 */
	ext: string
	/** 是否 base64 编码（否则为纯文本 percent-encoding） */
	isBase64: boolean
	/** 解码后的数据部分：base64 串（isBase64）或已解码文本 */
	payload: string
}

/**
 * 解析 Data URL。非 Data URL 时 isDataUrl=false 其余字段为空。
 */
export function parseDataUrl(value: string): DataUrlParts {
	if (value.indexOf('data:') !== 0) {
		return { isDataUrl: false, mime: '', ext: '', isBase64: false, payload: '' }
	}
	const comma = value.indexOf(',')
	if (comma < 0) {
		return { isDataUrl: false, mime: '', ext: '', isBase64: false, payload: '' }
	}
	const header = value.substring(5, comma)
	const payload = value.substring(comma + 1)
	const semi = header.indexOf(';')
	const mime = semi >= 0 ? header.substring(0, semi) : header
	const isBase64 = semi >= 0 && header.substring(semi + 1).toLowerCase() === 'base64'
	return {
		isDataUrl: true,
		mime,
		ext: mimeToExt(mime),
		isBase64,
		payload,
	}
}

/** mime → 扩展名（仅文件预览关心的子集） */
export function mimeToExt(mime: string): string {
	const table: Record<string, string> = {
		'image/png': 'png',
		'image/jpeg': 'jpg',
		'image/jpg': 'jpg',
		'image/gif': 'gif',
		'image/webp': 'webp',
		'image/bmp': 'bmp',
		'image/svg+xml': 'svg',
		'application/pdf': 'pdf',
		'text/plain': 'txt',
		'text/markdown': 'md',
		'text/csv': 'csv',
		'application/json': 'json',
	}
	return table[mime.toLowerCase()] ?? ''
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const B64_LOOKUP: number[] = (() => {
	const lookup: number[] = []
	for (let i = 0; i < 128; i++) lookup.push(-1)
	for (let i = 0; i < B64.length; i++) lookup[B64.charCodeAt(i)] = i
	return lookup
})()

/**
 * 判断是否像裸 base64 串（长度 >0、只含 base64 字符与填充、长度为 4 的倍数）。
 * 用于区分「裸 base64」与「普通字符串 URL」。
 */
export function looksLikeBase64(value: string): boolean {
	if (value === '' || value.length < 8 || value.length % 4 !== 0) return false
	return /^[A-Za-z0-9+/]+={0,2}$/.test(value)
}

/**
 * base64 字符串 → Uint8Array。
 */
export function base64ToBytes(base64: string): Uint8Array {
	const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '')
	const len = clean.length
	if (len === 0) return new Uint8Array(0)
	// 计算输出长度
	const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0
	const outLen = (len / 4) * 3 - padding
	const out = new Uint8Array(outLen)
	let p = 0
	for (let i = 0; i < len; i += 4) {
		const c0 = B64_LOOKUP[clean.charCodeAt(i)]
		const c1 = B64_LOOKUP[clean.charCodeAt(i + 1)]
		// '=' 填充位不在码表（查表得 -1），按 0 参与运算，否则负数的位运算会污染结果
		const c2 = i + 2 < len && clean[i + 2] !== '=' ? B64_LOOKUP[clean.charCodeAt(i + 2)] : 0
		const c3 = i + 3 < len && clean[i + 3] !== '=' ? B64_LOOKUP[clean.charCodeAt(i + 3)] : 0
		if (c0 < 0 || c1 < 0) break
		out[p++] = (c0 << 2) | (c1 >> 4)
		if (p < outLen) out[p++] = ((c1 & 15) << 4) | (c2 >> 2)
		if (p < outLen) out[p++] = ((c2 & 3) << 6) | c3
	}
	return out
}

/** Uint8Array → base64（无换行） */
export function bytesToBase64(bytes: Uint8Array): string {
	let result = ''
	const len = bytes.length
	for (let i = 0; i < len; i += 3) {
		const b0 = bytes[i]
		const b1 = i + 1 < len ? bytes[i + 1] : 0
		const b2 = i + 2 < len ? bytes[i + 2] : 0
		result += B64[b0 >> 2]
		result += B64[((b0 & 3) << 4) | (b1 >> 4)]
		result += i + 1 < len ? B64[((b1 & 15) << 2) | (b2 >> 6)] : '='
		result += i + 2 < len ? B64[b2 & 63] : '='
	}
	return result
}

/** UTF-8 字节 → 字符串（TextDecoder 不保证全端可用，手写解码） */
export function utf8Decode(bytes: Uint8Array): string {
	let result = ''
	for (let i = 0; i < bytes.length; i++) {
		const b0 = bytes[i]
		if (b0 < 0x80) {
			result += String.fromCharCode(b0)
		} else if (b0 < 0xe0) {
			const b1 = bytes[i + 1] ?? 0
			result += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f))
			i += 1
		} else if (b0 < 0xf0) {
			const b1 = bytes[i + 1] ?? 0
			const b2 = bytes[i + 2] ?? 0
			result += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f))
			i += 2
		} else {
			const b1 = bytes[i + 1] ?? 0
			const b2 = bytes[i + 2] ?? 0
			const b3 = bytes[i + 3] ?? 0
			let cp = ((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)
			cp -= 0x10000
			result += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff))
			i += 3
		}
	}
	return result
}

/** 字符串 → UTF-8 字节 */
export function utf8Encode(str: string): Uint8Array {
	const out: number[] = []
	for (let i = 0; i < str.length; i++) {
		let cp = str.charCodeAt(i)
		if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
			const lo = str.charCodeAt(i + 1)
			if (lo >= 0xdc00 && lo <= 0xdfff) {
				cp = (cp - 0xd800) * 0x400 + (lo - 0xdc00) + 0x10000
				i++
			}
		}
		if (cp < 0x80) {
			out.push(cp)
		} else if (cp < 0x800) {
			out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f))
		} else if (cp < 0x10000) {
			out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
		} else {
			out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
		}
	}
	return Uint8Array.from(out)
}
