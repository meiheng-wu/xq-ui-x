/**
 * 文件类型识别与类型元数据（纯 TS，无平台依赖）。
 *
 * 类型优先从扩展名解析；扩展名完全解析不出时（如 Web 端 chooseImage 返回的 blob: URL），
 * 可用 sniffExtFromBytes 按文件头魔数嗅探。有扩展名但不在支持列表（如 .xyz）仍按 unknown 降级。
 */

/** 文件大类：决定查看器走哪个渲染分支 */
export type XqFileKind = 'image' | 'document' | 'text' | 'markdown' | 'csv' | 'unknown'

/** 识别结果 */
export interface XqFileInfo {
	/** 小写扩展名（不含点），识别不出为空串 */
	ext: string
	/** 文件大类 */
	kind: XqFileKind
	/** 文档子类：pdf / word / excel / ppt / 其他文档 */
	doc: 'pdf' | 'word' | 'excel' | 'ppt' | 'other'
	/** 是否为文本类（text / markdown / csv 均按文本读取） */
	isText: boolean
}

const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg']
const WORD_EXTS = ['doc', 'docx']
const EXCEL_EXTS = ['xls', 'xlsx']
const PPT_EXTS = ['ppt', 'pptx']
const TEXT_EXTS = ['txt', 'json', 'log', 'xml', 'html', 'htm', 'js', 'ts', 'css', 'scss', 'vue', 'uvue', 'py', 'java', 'go', 'rs', 'c', 'cpp', 'h', 'sh', 'yml', 'yaml', 'ini', 'conf', 'md', 'markdown']

/** 各扩展名对应的卡片图标色（按大类着色，图标统一用 file / image） */
const KIND_COLOR: Record<XqFileKind, string> = {
	image: '#18b668',
	document: '#4080ff',
	text: '#909399',
	markdown: '#4080ff',
	csv: '#18b668',
	unknown: '#909399',
}

/** 文档子类的品牌色（卡片角标用） */
const DOC_COLOR: Record<XqFileInfo['doc'], string> = {
	pdf: '#fa5151',
	word: '#4080ff',
	excel: '#18b668',
	ppt: '#ff976a',
	other: '#909399',
}

/**
 * 从文件名或 URL 解析扩展名。
 * - 去掉 query / hash
 * - 多级扩展（tar.gz / .d.ts）取末级
 * - 统一小写
 */
export function getFileExt(name: string): string {
	if (name === '') return ''
	// 去掉 hash 与 query
	const noHash = name.split('#')[0]
	const noQuery = noHash.split('?')[0]
	// 去掉路径分隔符前的部分（兼容 http://a/b/c.png 与 file:///sdcard/a.png）
	const lastSlash = Math.max(noQuery.lastIndexOf('/'), noQuery.lastIndexOf('\\'))
	const base = lastSlash >= 0 ? noQuery.substring(lastSlash + 1) : noQuery
	if (base === '' || base === '.' || base === '..') return ''
	const dot = base.lastIndexOf('.')
	// 隐藏文件（.gitignore）视为无扩展名
	if (dot <= 0) return ''
	const ext = base.substring(dot + 1).toLowerCase()
	return /^[a-z0-9]+$/.test(ext) ? ext : ''
}

/**
 * 从 URL 解析文件名（含扩展名），解析不出返回空串。
 */
export function getFileNameFromUrl(url: string): string {
	if (url === '') return ''
	const noHash = url.split('#')[0]
	const noQuery = noHash.split('?')[0]
	const lastSlash = Math.max(noQuery.lastIndexOf('/'), noQuery.lastIndexOf('\\'))
	const base = lastSlash >= 0 ? noQuery.substring(lastSlash + 1) : noQuery
	// data: 协议没有文件名
	if (base === '' || url.indexOf('data:') === 0) return ''
	return base
}

/** 从扩展名推断文件信息 */
export function getFileInfo(ext: string): XqFileInfo {
	const e = ext.toLowerCase()
	if (IMAGE_EXTS.indexOf(e) >= 0) {
		return { ext: e, kind: 'image', doc: 'other', isText: false }
	}
	if (e === 'pdf') {
		return { ext: e, kind: 'document', doc: 'pdf', isText: false }
	}
	if (WORD_EXTS.indexOf(e) >= 0) {
		return { ext: e, kind: 'document', doc: 'word', isText: false }
	}
	if (EXCEL_EXTS.indexOf(e) >= 0) {
		return { ext: e, kind: 'document', doc: 'excel', isText: false }
	}
	if (PPT_EXTS.indexOf(e) >= 0) {
		return { ext: e, kind: 'document', doc: 'ppt', isText: false }
	}
	if (e === 'md' || e === 'markdown') {
		return { ext: e, kind: 'markdown', doc: 'other', isText: true }
	}
	if (e === 'csv') {
		return { ext: e, kind: 'csv', doc: 'other', isText: true }
	}
	if (TEXT_EXTS.indexOf(e) >= 0) {
		return { ext: e, kind: 'text', doc: 'other', isText: true }
	}
	return { ext: e, kind: 'unknown', doc: 'other', isText: false }
}

/** 类型对应的大类色（卡片图标着色） */
export function getFileKindColor(kind: XqFileKind): string {
	return KIND_COLOR[kind]
}

/** 文档子类品牌色 */
export function getFileDocColor(doc: XqFileInfo['doc']): string {
	return DOC_COLOR[doc]
}

/** 类型对应的内置图标名（xq-icon 图标集内） */
export function getFileIconName(kind: XqFileKind): string {
	if (kind === 'image') return 'image'
	if (kind === 'document' || kind === 'unknown') return 'file'
	if (kind === 'markdown') return 'list'
	return 'file'
}

/**
 * 从文件项（name / url / type）解析出扩展名。优先级：type > name 的扩展名 > url 的扩展名。
 */
export function resolveFileExt(type: string, name: string, url: string): string {
	if (type !== '') return type.replace(/^\./, '').toLowerCase()
	if (name !== '') {
		const fromName = getFileExt(name)
		if (fromName !== '') return fromName
	}
	if (url !== '') {
		if (url.indexOf('data:') === 0) {
			return extFromDataUrl(url)
		}
		return getFileExt(url)
	}
	return ''
}

/** 从 Data URL 的 mime 推断扩展名（image/png → png） */
export function extFromDataUrl(dataUrl: string): string {
	const match = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);/i.exec(dataUrl)
	if (match === null) return ''
	const mime = match[1].toLowerCase()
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
		'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
		'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
		'application/msword': 'doc',
		'application/vnd.ms-excel': 'xls',
		'application/vnd.ms-powerpoint': 'ppt',
	}
	return table[mime] ?? ''
}

/** 单字节大小是否超过归一化上限（FileSystemManager 官方建议单次 ≤16MB） */
export function isOverSizeLimit(bytes: number, limit: number = 16 * 1024 * 1024): boolean {
	return bytes > limit
}

/**
 * 按文件头魔数嗅探扩展名；识别不出返回空串。
 * 仅用于扩展名完全缺失的场景（chooseImage 返回的 blob: / 临时路径无扩展名）。
 * 签名参考常见格式：PNG / JPEG / GIF / BMP / WEBP / PDF / ZIP 类（xlsx docx pptx 等 OOXML）。
 */
export function sniffExtFromBytes(bytes: Uint8Array): string {
	if (bytes.length < 4) return ''
	// PNG: 89 50 4E 47 0D 0A 1A 0A
	if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png'
	// JPEG: FF D8 FF
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg'
	// GIF: GIF87a / GIF89a
	if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'gif'
	// BMP: 42 4D
	if (bytes[0] === 0x42 && bytes[1] === 0x4d) return 'bmp'
	// WEBP: RIFF....WEBP（需要前 12 字节）
	if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'webp'
	// PDF: %PDF
	if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return 'pdf'
	// ZIP 类容器（xlsx / docx / pptx 本质是 ZIP）：PK\x03\x04
	if (bytes[0] === 0x50 && bytes[1] === 0x4b && (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) && (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)) return 'zip'
	return ''
}
