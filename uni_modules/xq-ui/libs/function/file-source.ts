/**
 * 文件来源归一层（xq-file-preview 核心）。
 *
 * 把四种来源统一为 ResolvedFile：
 * - url（http(s) / 本地路径 / Data URL / 裸 base64 串）
 * - data（ArrayBuffer）
 * - base64（Data URL 或裸 base64 串）
 *
 * Web 端：FileSystemManager 不可用 → Blob + URL.createObjectURL / fetch().text()
 * App / 小程序 / 鸿蒙：getFileSystemManager().writeFile 落盘为临时文件
 */

import { getFileInfo, resolveFileExt, isOverSizeLimit, sniffExtFromBytes, type XqFileKind } from './file-type'
import { parseDataUrl, looksLikeBase64, base64ToBytes, utf8Decode } from './base64'

/** 归一化上限（FileSystemManager 官方建议单次 ≤16MB） */
export const FILE_SIZE_LIMIT = 16 * 1024 * 1024

/** 文件项（与组件 props 对齐） */
export interface XqFileSource {
	url?: string
	data?: ArrayBuffer | null
	base64?: string
	name?: string
	size?: number
	type?: string
}

/** 归一化结果 */
export interface ResolvedFile {
	/** 文件名（含扩展名） */
	name: string
	/** 小写扩展名 */
	ext: string
	/** 文件大类 */
	kind: XqFileKind
	/** 可传给 image / openDocument 的路径：本地路径 / Blob URL / http URL */
	path: string
	/** 文本内容（仅文本类 / markdown / csv 有值） */
	text?: string
	/** 字节数（未知为 -1） */
	size: number
	/** 本次归一化产生的临时资源（关闭时清理） */
	isTemp: boolean
	/** 来源类型 */
	source: 'url' | 'local' | 'data' | 'base64'
}

/** 失败阶段 */
export type XqFileErrorStage = 'resolve' | 'download' | 'parse' | 'open'

/**
 * 归一化失败的稳定错误码。
 * 组件层按 code 查内置文案（语言包 xqFilePreview.*），业务方也可据此做定向处理；
 * `message` 为英文兜底，仅在未接入 i18n 时直接展示。
 */
export type XqFileErrorCode =
	| 'writeTempFail' // 写临时文件失败
	| 'readFail' // 读本地文件失败
	| 'downloadFail' // 下载失败（网络 / HTTP 非 200）
	| 'downloadHtml' // 服务端返回网页而非文件
	| 'overSize' // 超过大小限制
	| 'noSource' // 未提供文件来源
	| 'unknown' // 其它

/** 归一化失败 */
export class XqFileResolveError extends Error {
	stage: XqFileErrorStage
	/** 稳定错误码（对应语言包 xqFilePreview 的同名键） */
	code: XqFileErrorCode
	/** 附加明细（如 HTTP 状态码、底层 errMsg），便于日志排查 */
	detail?: string
	constructor(stage: XqFileErrorStage, message: string, code: XqFileErrorCode = 'unknown', detail?: string) {
		super(message)
		this.name = 'XqFileResolveError'
		this.stage = stage
		this.code = code
		this.detail = detail
	}
}

/* ------------------------------ 判定 ------------------------------ */

/** 是否 Data URL */
export const isDataUrl = (value: string): boolean => value.indexOf('data:') === 0

/** 是否网络地址 */
export const isRemoteUrl = (value: string): boolean => /^https?:\/\//i.test(value)

/** 是否 base64 来源（Data URL 的 base64 或裸 base64 串） */
export const isBase64Source = (value: string): boolean => {
	if (isDataUrl(value)) return true
	return looksLikeBase64(value)
}

/** 推断文件名 */
export const guessFileName = (item: XqFileSource): string => {
	if (item.name !== undefined && item.name !== '') return item.name
	if (item.url !== undefined && item.url !== '') {
		if (isDataUrl(item.url)) {
			const parsed = parseDataUrl(item.url)
			return parsed.ext !== '' ? `file.${parsed.ext}` : 'file'
		}
		const noQuery = item.url.split('#')[0].split('?')[0]
		const base = noQuery.substring(Math.max(noQuery.lastIndexOf('/'), noQuery.lastIndexOf('\\')) + 1)
		if (base !== '' && !isBase64Source(item.url)) return base
		return 'file'
	}
	return 'file'
}

/** 推断扩展名：type > name > url（Data URL 走 mime） */
export const guessFileExt = (item: XqFileSource): string => {
	const name = guessFileName(item)
	return resolveFileExt(item.type ?? '', name, item.url ?? '')
}

/** 推断字节数 */
export const guessFileSize = (item: XqFileSource): number => {
	if (typeof item.size === 'number' && item.size >= 0) return item.size
	if (item.data !== undefined && item.data !== null) return item.data.byteLength
	const b64 = item.base64 !== undefined && item.base64 !== '' ? item.base64 : item.url ?? ''
	if (b64 !== '' && isBase64Source(b64)) {
		const parsed = parseDataUrl(b64)
		const payload = parsed.isDataUrl ? parsed.payload : b64
		return Math.floor(payload.length * 0.75) - (payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0)
	}
	return -1
}

/* ------------------------------ base64 → 字节 ------------------------------ */

/** base64 来源 → 字节数组（自动剥离 Data URL 前缀） */
export const base64SourceToBytes = (value: string): Uint8Array => {
	const parsed = parseDataUrl(value)
	const payload = parsed.isDataUrl ? parsed.payload : value
	return base64ToBytes(payload)
}

/** 扩展名 → mime（仅 Web Blob 类型用） */
export const extToMime = (ext: string): string => {
	const table: Record<string, string> = {
		png: 'image/png',
		jpg: 'image/jpeg',
		jpeg: 'image/jpeg',
		gif: 'image/gif',
		webp: 'image/webp',
		bmp: 'image/bmp',
		svg: 'image/svg+xml',
		pdf: 'application/pdf',
		txt: 'text/plain',
		md: 'text/markdown',
		csv: 'text/csv',
		json: 'application/json',
	}
	return table[ext] ?? 'application/octet-stream'
}

/* ------------------------------ 临时资源登记 ------------------------------ */

/** 本次会话创建的 Blob URL（关闭时 revoke） */
const webTempUrls = new Set<string>()

/** 本次会话落盘的临时文件路径（关闭时 unlink） */
const nativeTempFiles = new Set<string>()

/** 登记临时文件路径 */
export const registerTempFile = (path: string): void => {
	nativeTempFiles.add(path)
}

/** 是否浏览器环境（Web 端无 FileSystemManager；jsdom 同样命中） */
export const hasDom = (): boolean => typeof document !== 'undefined'

/** Web：字节 → Blob URL 并登记 */
export const webBytesToObjectUrl = (bytes: Uint8Array, mime: string): string => {
	const blob = new Blob([bytes as unknown as BlobPart], { type: mime })
	const url = URL.createObjectURL(blob)
	webTempUrls.add(url)
	return url
}

/** Web：释放本次会话创建的全部 Blob URL */
export const releaseWebTempUrls = (): void => {
	webTempUrls.forEach((u) => {
		try {
			URL.revokeObjectURL(u)
		} catch (e) {
			// ignore
		}
	})
	webTempUrls.clear()
}

/* ------------------------------ 本地文件系统（App / 小程序 / 鸿蒙） ------------------------------ */

/** FileSystemManager 是否可用（Web 不可用；测试环境 jsdom 不可用） */
export const hasFileSystemManager = (): boolean => {
	return typeof uni !== 'undefined' && typeof (uni as unknown as { getFileSystemManager?: unknown }).getFileSystemManager === 'function'
}

/** 生成临时文件路径（非 Web 端） */
export const makeTempFilePath = (ext: string): string => {
	const dir = (uni as unknown as { env?: { USER_DATA_PATH?: string } }).env?.USER_DATA_PATH ?? ''
	const safeExt = ext !== '' && /^[a-z0-9]+$/.test(ext) ? ext : 'bin'
	const stamp = `${Date.now()}_${Math.floor(Math.random() * 100000)}`
	return dir !== '' ? `${dir}/xq_file_preview_${stamp}.${safeExt}` : `xq_file_preview_${stamp}.${safeExt}`
}

/** 非 Web：写二进制到临时文件，返回路径 */
export const writeBytesToTempFile = (bytes: Uint8Array, ext: string): Promise<string> => {
	return new Promise((resolve, reject) => {
		const fs = (uni as unknown as { getFileSystemManager: () => FileSystemManager }).getFileSystemManager()
		const path = makeTempFilePath(ext)
		fs.writeFile({
			filePath: path,
			data: bytes.buffer as ArrayBuffer,
			encoding: 'binary',
			success: () => {
				registerTempFile(path)
				resolve(path)
			},
			fail: (err: unknown) => reject(new XqFileResolveError('resolve', `Failed to write temp file: ${errMsg(err)}`, 'writeTempFail', errMsg(err))),
		} as unknown as WriteFileOptions)
	})
}

/** 非 Web：写文本到临时文件，返回路径 */
export const writeTextToTempFile = (text: string, ext: string): Promise<string> => {
	return new Promise((resolve, reject) => {
		const fs = (uni as unknown as { getFileSystemManager: () => FileSystemManager }).getFileSystemManager()
		const path = makeTempFilePath(ext)
		fs.writeFile({
			filePath: path,
			data: text,
			encoding: 'utf8',
			success: () => {
				registerTempFile(path)
				resolve(path)
			},
			fail: (err: unknown) => reject(new XqFileResolveError('resolve', `Failed to write temp file: ${errMsg(err)}`, 'writeTempFail', errMsg(err))),
		} as unknown as WriteFileOptions)
	})
}

/** 非 Web：读本地文件文本 */
export const readLocalText = (path: string): Promise<string> => {
	return new Promise((resolve, reject) => {
		const fs = (uni as unknown as { getFileSystemManager: () => FileSystemManager }).getFileSystemManager()
		fs.readFile({
			filePath: path,
			encoding: 'utf8',
			success: (res: ReadFileSuccessResult) => {
				const data = res.data as string | ArrayBuffer
				resolve(typeof data === 'string' ? data : utf8Decode(new Uint8Array(data)))
			},
			fail: (err: unknown) => reject(new XqFileResolveError('parse', `Failed to read file: ${errMsg(err)}`, 'readFail', errMsg(err))),
		} as unknown as ReadFileOptions)
	})
}

/** 非 Web：删除临时文件（失败静默） */
export const removeTempFile = (path: string): void => {
	if (!hasFileSystemManager()) return
	try {
		const fs = (uni as unknown as { getFileSystemManager: () => FileSystemManager }).getFileSystemManager()
		fs.unlink({ filePath: path } as unknown as UnLinkOptions)
	} catch (e) {
		// ignore
	}
	nativeTempFiles.delete(path)
}

/** 释放本次会话全部临时资源（Blob URL + 临时文件） */
export const releaseTempResources = (): void => {
	releaseWebTempUrls()
	nativeTempFiles.forEach((path) => removeTempFile(path))
	nativeTempFiles.clear()
}

/**
 * 精确释放单个临时资源（按路径）。
 * 只处理本次会话登记过的 Blob URL / 临时文件，非登记路径（业务自己的 URL、本地文件）原样忽略。
 * 多个查看器实例共存时各自只释放自己持有的那一个，互不影响。
 */
export const releaseTempPath = (path: string): void => {
	if (path === '') return
	if (webTempUrls.has(path)) {
		try {
			URL.revokeObjectURL(path)
		} catch (e) {
			// ignore
		}
		webTempUrls.delete(path)
		return
	}
	if (nativeTempFiles.has(path)) removeTempFile(path)
}

/** 错误信息归一化 */
export const errMsg = (err: unknown): string => {
	if (err === null || err === undefined) return 'Unknown error'
	if (typeof err === 'string') return err
	const e = err as { errMsg?: string; message?: string }
	return e.errMsg ?? e.message ?? JSON.stringify(err)
}

/* ------------------------------ 下载 ------------------------------ */

/**
 * 判断响应是否其实是 HTML 页面（而不是文件）。
 * 常见于：SPA dev server 兜底、网关鉴权跳登录页、错误兜底页 —— HTTP 200 但内容不是文件，
 * 不校验会把 HTML 当 PDF / 图片保存成坏文件。
 */
export const isHtmlContentType = (contentType: string): boolean => {
	const ct = contentType.split(';')[0].trim().toLowerCase()
	return ct === 'text/html' || ct === 'application/xhtml+xml'
}

/** 下载网络文件到本地临时路径（非 Web 端 openDocument 要求本地路径）；非文本类校验响应不能是 HTML 页面 */
export const downloadToTempFile = (url: string, ext: string = ''): Promise<string> => {
	const expectHtml = ext === 'html' || ext === 'htm'
	return new Promise((resolve, reject) => {
		uni.downloadFile({
			url,
			success: (res) => {
				if (res.statusCode !== 200 && res.statusCode !== 0) {
					reject(new XqFileResolveError('download', `Download failed (HTTP ${res.statusCode})`, 'downloadFail', `HTTP ${res.statusCode}`))
					return
				}
				// 网关鉴权跳登录页 / 兜底页会以 200 返回 HTML，按下载失败处理
				const header = (res as unknown as { header?: Record<string, string> }).header ?? {}
				const contentType = header['Content-Type'] ?? header['content-type'] ?? header['CONTENT-TYPE'] ?? ''
				if (!expectHtml && isHtmlContentType(String(contentType))) {
					reject(new XqFileResolveError('download', 'Download failed: server returned a web page instead of a file', 'downloadHtml'))
					return
				}
				registerTempFile(res.tempFilePath)
				resolve(res.tempFilePath)
			},
			fail: (err: unknown) => reject(new XqFileResolveError('download', `Download failed: ${errMsg(err)}`, 'downloadFail', errMsg(err))),
		})
	})
}

/**
 * Web：统一 fetch 包装。
 * 网络层异常（断网 / DNS / CORS / 混合内容）统一包装为 download 阶段错误，
 * 避免把浏览器原始英文报错（如 "Failed to fetch"）直接漏给用户。
 */
export const webFetch = async (url: string): Promise<Response> => {
	let res: Response
	try {
		res = await fetch(url)
	} catch (e) {
		throw new XqFileResolveError('download', `Download failed: ${errMsg(e)}`, 'downloadFail', errMsg(e))
	}
	if (!res.ok && res.status !== 0) {
		throw new XqFileResolveError('download', `Download failed (HTTP ${res.status})`, 'downloadFail', `HTTP ${res.status}`)
	}
	return res
}

/** Web：下载到 Blob URL；非文本类文件校验响应不能是 HTML 页面 */
export const webDownloadToObjectUrl = async (url: string, mime: string): Promise<string> => {
	const res = await webFetch(url)
	if (mime !== 'text/html' && isHtmlContentType(res.headers.get('content-type') ?? '')) {
		throw new XqFileResolveError('download', 'Download failed: server returned a web page instead of a file', 'downloadHtml')
	}
	const blob = await res.blob()
	if (blob.size > FILE_SIZE_LIMIT) throw new XqFileResolveError('resolve', 'File exceeds the 16MB limit', 'overSize')
	const blobUrl = URL.createObjectURL(blob)
	webTempUrls.add(blobUrl)
	return blobUrl
}

/* ------------------------------ 主入口 ------------------------------ */

/**
 * 归一化文件来源。
 * @param item 文件项
 * @param needText 是否需要读取文本内容（text / markdown / csv 分支传 true）
 */
export const resolveFileSource = async (item: XqFileSource, needText: boolean = false): Promise<ResolvedFile> => {
	const name = guessFileName(item)
	// 扩展名解析不出（chooseImage 的 blob: / 临时路径无扩展名）时读文件头魔数嗅探补齐
	let ext = guessFileExt(item)
	if (ext === '') {
		ext = await sniffExtOfSource(item)
	}
	const info = getFileInfo(ext)
	const size = guessFileSize(item)
	if (size > FILE_SIZE_LIMIT) throw new XqFileResolveError('resolve', 'File exceeds the 16MB limit', 'overSize')

	const build = (path: string, source: ResolvedFile['source'], text: string | undefined, isTemp: boolean): ResolvedFile => {
		const result: ResolvedFile = { name, ext, kind: info.kind, path, size, isTemp, source }
		if (text !== undefined) result.text = text
		return result
	}

	// 无扩展名且嗅探失败：确认字节来源后仍按 unknown 走降级；图片分支依赖 info.kind
	const isImageBySniff = info.kind === 'image'

	// 1) ArrayBuffer 来源
	if (item.data !== undefined && item.data !== null) {
		const bytes = new Uint8Array(item.data)
		if (hasDom()) {
			const path = webBytesToObjectUrl(bytes, extToMime(ext))
			const text = needText ? utf8Decode(bytes) : undefined
			return build(path, 'data', text, true)
		}
		const path = await writeBytesToTempFile(bytes, ext)
		return build(path, 'data', needText ? utf8Decode(bytes) : undefined, true)
	}

	// 2) base64 字段来源
	if (item.base64 !== undefined && item.base64 !== '') {
		const bytes = base64SourceToBytes(item.base64)
		if (hasDom()) {
			const path = webBytesToObjectUrl(bytes, extToMime(ext))
			return build(path, 'base64', needText ? utf8Decode(bytes) : undefined, true)
		}
		const path = await writeBytesToTempFile(bytes, ext)
		return build(path, 'base64', needText ? utf8Decode(bytes) : undefined, true)
	}

	// 3) url 来源
	const url = item.url ?? ''
	if (url === '') throw new XqFileResolveError('resolve', 'No file source provided (url / data / base64)', 'noSource')

	// 3.1 Data URL / 裸 base64（小程序 image 不支持 data: 协议，必须落盘）
	if (isDataUrl(url) || isBase64Source(url)) {
		const bytes = base64SourceToBytes(url)
		if (hasDom()) {
			const path = webBytesToObjectUrl(bytes, extToMime(ext))
			return build(path, 'base64', needText ? utf8Decode(bytes) : undefined, true)
		}
		const path = await writeBytesToTempFile(bytes, ext)
		return build(path, 'base64', needText ? utf8Decode(bytes) : undefined, true)
	}

	// 3.2 网络地址
	if (isRemoteUrl(url)) {
		// 文本类：直接拉取文本
		if (needText) {
			if (hasDom()) {
				const res = await webFetch(url)
				const text = await res.text()
				return build(url, 'url', text, false)
			}
			const path = await downloadToTempFile(url, ext)
			const text = await readLocalText(path)
			return build(path, 'url', text, true)
		}
		// 图片：直接用 URL（image / previewImage 原生支持网络图）
		if (info.kind === 'image') {
			return build(url, 'url', undefined, false)
		}
		// 文档：openDocument 要求本地路径，需下载
		if (!hasDom()) {
			const path = await downloadToTempFile(url, ext)
			return build(path, 'url', undefined, true)
		}
		// Web 文档：下载为 Blob URL（供 iframe / 解析 / 下载引导）
		const path = await webDownloadToObjectUrl(url, extToMime(ext))
		return build(path, 'url', undefined, true)
	}

	// 3.3 本地路径（含 blob:）
	if (needText) {
		if (hasDom()) {
			const res = await webFetch(url)
			return build(url, 'local', await res.text(), false)
		}
		const text = await readLocalText(url)
		return build(url, 'local', text, false)
	}
	// Web 端本地路径：图片直连（blob: / http: image 原生支持）；文档类下载为 Blob URL 走
	// iframe / 解析 / 下载引导，并做 HTML 校验（dev server 对不存在路径返回 200 兜底页）
	if (hasDom()) {
		if (isImageBySniff) {
			return build(url, 'local', undefined, false)
		}
		if (info.kind === 'document') {
			const path = await webDownloadToObjectUrl(url, extToMime(ext))
			return build(path, 'local', undefined, true)
		}
	}
	return build(url, 'local', undefined, false)
}

/** 扩展名缺失时的内容嗅探：Web 读 blob.type 或文件头魔数；非 Web 读本地文件头 */
const sniffExtOfSource = async (item: XqFileSource): Promise<string> => {
	// ArrayBuffer / base64 来源：直接看字节
	if (item.data !== undefined && item.data !== null) {
		return sniffExtFromBytes(new Uint8Array(item.data))
	}
	if (item.base64 !== undefined && item.base64 !== '') {
		const bytes = base64SourceToBytes(item.base64)
		return sniffExtFromBytes(bytes.subarray(0, 16))
	}
	const url = item.url ?? ''
	if (url === '') return ''
	if (isDataUrl(url)) {
		const parsed = parseDataUrl(url)
		return parsed.ext !== '' ? parsed.ext : sniffExtFromBytes(base64SourceToBytes(url).subarray(0, 16))
	}
	if (!hasDom()) {
		// 非 Web：uni.getFileSystemManager 读文件头（临时 / 用户目录均可）
		try {
			const head = await readLocalHead(url, 16)
			return sniffExtFromBytes(head)
		} catch (e) {
			return ''
		}
	}
	// Web：fetch 前 16 字节（blob: 与同源路径均可）
	try {
		const res = await fetch(url)
		if (!res.ok) return ''
		const buf = await res.arrayBuffer()
		return sniffExtFromBytes(new Uint8Array(buf).subarray(0, 16))
	} catch (e) {
		return ''
	}
}

/** 非 Web 端读本地文件头 N 字节 */
const readLocalHead = (path: string, n: number): Promise<Uint8Array> => {
	return new Promise((resolve, reject) => {
		const fsm = uni.getFileSystemManager()
		fsm.readFile({
			filePath: path,
			position: 0,
			length: n,
			success: (res: unknown) => resolve(new Uint8Array((res as { data: ArrayBuffer }).data)),
			fail: (err: unknown) => reject(new Error((err as { errMsg?: string }).errMsg ?? 'read fail')),
		} as never)
	})
}
