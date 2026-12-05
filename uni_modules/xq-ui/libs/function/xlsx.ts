/**
 * xlsx 解析（纯 TS，仅 Web 端启用）：
 * - xlsx 本质是 ZIP 容器，用浏览器原生 DecompressionStream('deflate-raw') 解压，零第三方依赖
 * - 手写 ZIP 解包：从 EOCD 定位中央目录，逐条目读本地头后解压
 * - 解析 OOXML：workbook（sheet 名与顺序）→ rels（rId → 文件路径）→ sheet1.xml（单元格矩阵）
 * - 单元格取值：t="s" 共享字符串 / t="inlineStr" 内联字符串 / t="str" 公式串 / t="b" 布尔 / 默认数字原样
 * - 不解析 styles.xml：日期序列号按原样展示（预览场景可接受）
 */

export interface XlsxSheet {
	/** 工作表名 */
	name: string
	/** 首行作为表头 */
	head: string[]
	/** 数据行（长度与 head 对齐） */
	rows: string[][]
}

export interface XlsxResult {
	sheets: XlsxSheet[]
}

/** 是否具备 Web 解析条件（DecompressionStream + Blob + Response） */
export const isXlsxParseSupported = (): boolean => {
	// #ifdef WEB
	return typeof DecompressionStream !== 'undefined' && typeof Blob !== 'undefined' && typeof Response !== 'undefined'
	// #endif
	// #ifndef WEB
	return false
	// #endif
}

/* ------------------------------ ZIP 解包 ------------------------------ */

const u16 = (b: Uint8Array, p: number): number => b[p] | (b[p + 1] << 8)
const u32 = (b: Uint8Array, p: number): number => (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24)) >>> 0

/** Latin-1 解码（ZIP 文件名均为 ASCII 范围） */
const latin1 = (b: Uint8Array): string => {
	let s = ''
	for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i])
	return s
}

/** deflate-raw 解压（浏览器原生 WebStream） */
const inflateRaw = async (data: Uint8Array): Promise<Uint8Array> => {
	const DS = (globalThis as Record<string, unknown>)['DecompressionStream'] as (new (format: string) => unknown) | undefined
	if (typeof DS !== 'function') throw new Error('DecompressionStream is not available')
	const ds = new (DS as new (format: string) => TransformStream<Uint8Array, Uint8Array>)('deflate-raw')
	const stream = new Blob([data as unknown as BlobPart]).stream().pipeThrough(ds)
	const buf = await new Response(stream).arrayBuffer()
	return new Uint8Array(buf)
}

export interface ZipEntry {
	name: string
	data: Uint8Array
}

/**
 * 解包 ZIP：定位 EOCD → 遍历中央目录 → 按本地头偏移取出条目数据并解压。
 * 只支持存储（method 0）与 deflate（method 8），xlsx 两者都可能出现。
 */
export const unzip = async (bytes: Uint8Array): Promise<Map<string, Uint8Array>> => {
	const out = new Map<string, Uint8Array>()
	// 从尾部扫描 EOCD 魔数 0x06054b50（注释区最长 65535 + 固定 22 字节）
	let eocd = -1
	const minPos = Math.max(0, bytes.length - 65557)
	for (let i = bytes.length - 22; i >= minPos; i--) {
		if (u32(bytes, i) === 0x06054b50) {
			eocd = i
			break
		}
	}
	if (eocd < 0) throw new Error('Not a valid ZIP/xlsx file')
	const count = u16(bytes, eocd + 10)
	let p = u32(bytes, eocd + 16)
	for (let n = 0; n < count; n++) {
		if (u32(bytes, p) !== 0x02014b50) break
		const method = u16(bytes, p + 10)
		const compSize = u32(bytes, p + 20)
		const nameLen = u16(bytes, p + 28)
		const extraLen = u16(bytes, p + 30)
		const commentLen = u16(bytes, p + 32)
		const localOffset = u32(bytes, p + 42)
		const name = latin1(bytes.subarray(p + 46, p + 46 + nameLen))
		// 本地头：30 字节固定 + 文件名 + 扩展字段，其后是数据
		if (u32(bytes, localOffset) === 0x04034b50) {
			const lNameLen = u16(bytes, localOffset + 26)
			const lExtraLen = u16(bytes, localOffset + 28)
			const start = localOffset + 30 + lNameLen + lExtraLen
			const raw = bytes.subarray(start, start + compSize)
			if (method === 0) {
				out.set(name, raw.slice())
			} else if (method === 8) {
				out.set(name, await inflateRaw(raw))
			}
		}
		p += 46 + nameLen + extraLen + commentLen
	}
	return out
}

/* ------------------------------ XML 工具 ------------------------------ */

const decodeEntities = (s: string): string => {
	return s
		.replace(/&#x([0-9a-fA-F]+);/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
		.replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(parseInt(d, 10)))
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
}

/** 取元素内文本（含自闭合为空串）；只取第一处 */
const tagText = (xml: string, tag: string): string => {
	const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))
	return m ? decodeEntities(m[1]) : ''
}

/** 元素属性值 */
const attr = (tagXml: string, name: string): string => {
	const m = tagXml.match(new RegExp(`${name}="([^"]*)"`))
	return m ? decodeEntities(m[1]) : ''
}

/** 列标 A/AA → 0 基列号 */
const colIndex = (ref: string): number => {
	let n = 0
	for (let i = 0; i < ref.length; i++) {
		const c = ref.charCodeAt(i)
		if (c < 65 || c > 90) break
		n = n * 26 + (c - 64)
	}
	return n - 1
}

/* ------------------------------ OOXML ------------------------------ */

/** 共享字符串表：每个 <si> 内所有 <t> 拼接（富文本 runs） */
const parseSharedStrings = (xml: string): string[] => {
	const list: string[] = []
	const siRe = /<si[^>]*>([\s\S]*?)<\/si>/g
	let m: RegExpExecArray | null
	while ((m = siRe.exec(xml)) !== null) {
		let text = ''
		const tRe = /<t[^>]*>([\s\S]*?)<\/t>/g
		let t: RegExpExecArray | null
		while ((t = tRe.exec(m[1])) !== null) text += decodeEntities(t[1])
		list.push(text)
	}
	return list
}

interface SheetRef {
	name: string
	target: string
}

/** workbook.xml 的 sheet 列表 + workbook.xml.rels 的 rId → 路径映射 */
const parseSheetRefs = (workbookXml: string, relsXml: string): SheetRef[] => {
	const relMap = new Map<string, string>()
	const relRe = /<Relationship\b[^>]*>/g
	let m: RegExpExecArray | null
	while ((m = relRe.exec(relsXml)) !== null) {
		const id = attr(m[0], 'Id')
		const target = attr(m[0], 'Target')
		if (id !== '') relMap.set(id, target)
	}
	const refs: SheetRef[] = []
	const sheetRe = /<sheet\b[^>]*>/g
	while ((m = sheetRe.exec(workbookXml)) !== null) {
		const name = attr(m[0], 'name')
		const rid = attr(m[0], 'r:id') || attr(m[0], 'id')
		const target = relMap.get(rid) ?? ''
		refs.push({ name: name === '' ? `Sheet${refs.length + 1}` : name, target })
	}
	return refs
}

/** rels Target 归一化为 ZIP 内路径：相对路径基于 xl/ */
const resolveSheetPath = (target: string): string => {
	let t = target.replace(/^\/+/, '')
	if (!/^xl\//.test(t)) t = `xl/${t}`
	return t
}

/** 单个 sheet XML → 二维表（稀疏单元格按列号对齐） */
const parseSheetXml = (xml: string, shared: string[]): string[][] => {
	const rows: string[][] = []
	let maxWidth = 0
	const rowRe = /<row[^>]*>([\s\S]*?)<\/row>|<row[^>]*\/>/g
	let rm: RegExpExecArray | null
	while ((rm = rowRe.exec(xml)) !== null) {
		const rowXml = rm[0]
		const cells: string[] = []
		let width = 0
		const cellRe = /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g
		let cm: RegExpExecArray | null
		let autoCol = 0
		while ((cm = cellRe.exec(rowXml)) !== null) {
			const attrs = cm[1] ?? ''
			const body = cm[2] ?? ''
			const ref = attr(attrs, 'r')
			const col = ref !== '' ? colIndex(ref) : autoCol
			autoCol = col + 1
			let value = ''
			const t = attr(attrs, 't')
			if (t === 'inlineStr') {
				const isM = body.match(/<is[^>]*>([\s\S]*?)<\/is>/)
				if (isM) {
					const tRe = /<t[^>]*>([\s\S]*?)<\/t>/g
					let tm: RegExpExecArray | null
					while ((tm = tRe.exec(isM[1])) !== null) value += decodeEntities(tm[1])
				}
			} else if (t === 's') {
				const idx = parseInt(tagText(body, 'v'), 10)
				value = Number.isNaN(idx) ? '' : (shared[idx] ?? '')
			} else {
				// t="str" 公式串 / t="b" 布尔 / 默认数字：取 <v> 原文
				value = tagText(body, 'v')
				if (t === 'b') value = value === '1' ? 'TRUE' : value === '0' ? 'FALSE' : value
			}
			if (col >= 0) {
				cells[col] = value
				if (col + 1 > width) width = col + 1
			}
		}
		// 去除行尾空单元格，并把跳列留下的洞归一为空串
		let end = width
		while (end > 0 && (cells[end - 1] ?? '') === '') end--
		const row: string[] = []
		for (let i = 0; i < end; i++) row.push(cells[i] ?? '')
		if (row.length > maxWidth) maxWidth = row.length
		rows.push(row)
	}
	// 全表按最大宽度补齐（首行作为表头，后续行与表头对齐）
	for (const r of rows) {
		while (r.length < maxWidth) r.push('')
	}
	return rows
}

/**
 * 解析 xlsx 字节为工作表数组。
 * @param bytes xlsx 文件字节
 * @throws 解包或解析失败时抛错（调用方应回退下载引导态）
 */
export const parseXlsx = async (bytes: Uint8Array): Promise<XlsxResult> => {
	const files = await unzip(bytes)
	const decode = (b: Uint8Array): string => new TextDecoder().decode(b)
	const workbookRaw = files.get('xl/workbook.xml')
	if (workbookRaw === undefined) throw new Error('Missing workbook.xml')
	const workbookXml = decode(workbookRaw)
	const relsRaw = files.get('xl/_rels/workbook.xml.rels')
	const relsXml = relsRaw !== undefined ? decode(relsRaw) : ''
	const sharedRaw = files.get('xl/sharedStrings.xml')
	const shared = sharedRaw !== undefined ? parseSharedStrings(decode(sharedRaw)) : []

	let refs = parseSheetRefs(workbookXml, relsXml).filter((r) => r.target !== '')
	// 无 rels 时按 worksheets 目录兜底
	if (refs.length === 0) {
		const names = Array.from(files.keys())
			.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
			.sort()
		refs = names.map((n, i) => ({ name: `Sheet${i + 1}`, target: n }))
	}

	const sheets: XlsxSheet[] = []
	for (const ref of refs) {
		const path = resolveSheetPath(ref.target)
		const sheetRaw = files.get(path)
		if (sheetRaw === undefined) continue
		const table = parseSheetXml(decode(sheetRaw), shared)
		if (table.length === 0) {
			sheets.push({ name: ref.name, head: [], rows: [] })
			continue
		}
		sheets.push({ name: ref.name, head: table[0], rows: table.slice(1) })
	}
	return { sheets }
}
