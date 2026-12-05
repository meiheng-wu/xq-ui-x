/**
 * Markdown 解析器（纯 TS，无平台依赖）→ 节点树。
 *
 * 支持：ATX 标题 h1-h6、段落、围栏代码块、引用、有序/无序/任务列表（可嵌套）、
 * 分隔线、GFM 表格；行内：粗体、斜体、删除线、行内代码、链接、图片、自动链接、转义。
 * 输出块节点数组，由 .uvue 组件渲染。
 */

export type MdInlineType = 'text' | 'bold' | 'italic' | 'strike' | 'inlineCode' | 'link' | 'image'

export interface MdInline {
	type: MdInlineType
	text?: string
	url?: string
	alt?: string
	children?: MdInline[]
}

export type MdAlign = 'left' | 'center' | 'right' | ''

export interface MdNode {
	type: 'heading' | 'paragraph' | 'code' | 'quote' | 'list' | 'listItem' | 'table' | 'hr'
	level?: number
	lang?: string
	body?: string
	inline?: MdInline[]
	children?: MdNode[]
	ordered?: boolean
	start?: number
	head?: MdInline[][]
	aligns?: MdAlign[]
	rows?: MdInline[][][]
	/** 任务列表项：是否勾选（仅 type=listItem） */
	checked?: boolean
	/** 是否任务项（仅 type=listItem） */
	task?: boolean
}

/** 列表项（含任务项），仅作为 list 的 children 出现；MdNode 的收窄子类型 */
export interface MdListItem extends MdNode {
	type: 'listItem'
}

const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/
const HR_RE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/
const UL_RE = /^(\s*)([-*+])\s+(.*)$/
const OL_RE = /^(\s*)(\d{1,9})[.)]\s+(.*)$/
const TASK_RE = /^\[([ xX])\]\s+(.*)$/
const QUOTE_RE = /^\s{0,3}>\s?(.*)$/
const FENCE_RE = /^\s{0,3}(```+|~~~+)\s*([\w+-]*)\s*$/
const TABLE_SEP_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/

/* ------------------------------ 行内解析 ------------------------------ */

const findClosing = (s: string, from: number, marker: string): number => {
	let i = from
	while (i < s.length) {
		if (s[i] === '\\') {
			i += 2
			continue
		}
		if (s.startsWith(marker, i)) return i
		i++
	}
	return -1
}

/** 拆出以 marker 开头、闭合后的子串，返回 [children, nextIndex]；不闭合返回 null */
const takeEmphasis = (text: string, i: number, marker: string): [string, number] | null => {
	const end = findClosing(text, i + marker.length, marker)
	if (end < 0) return null
	const inner = text.substring(i + marker.length, end)
	if (inner.trim() === '') return null
	return [inner, end + marker.length]
}

export function parseInline(text: string): MdInline[] {
	const nodes: MdInline[] = []
	let buf = ''
	let i = 0
	const flush = (): void => {
		if (buf !== '') {
			nodes.push({ type: 'text', text: buf })
			buf = ''
		}
	}
	while (i < text.length) {
		const ch = text[i]
		if (ch === '\\' && i + 1 < text.length && /[\\`*_{}\[\]()#+\-.!~>|]/.test(text[i + 1])) {
			buf += text[i + 1]
			i += 2
			continue
		}
		if (ch === '`') {
			const end = text.indexOf('`', i + 1)
			if (end > 0) {
				flush()
				nodes.push({ type: 'inlineCode', text: text.substring(i + 1, end) })
				i = end + 1
				continue
			}
		}
		if (text.startsWith('![', i)) {
			const close = text.indexOf('](', i + 2)
			if (close > 0) {
				const end = text.indexOf(')', close)
				if (end > 0) {
					flush()
					nodes.push({ type: 'image', alt: text.substring(i + 2, close), url: text.substring(close + 2, end) })
					i = end + 1
					continue
				}
			}
		}
		if (ch === '[') {
			const close = text.indexOf('](', i + 1)
			if (close > 0) {
				const end = text.indexOf(')', close)
				if (end > 0) {
					flush()
					nodes.push({ type: 'link', url: text.substring(close + 2, end), children: parseInline(text.substring(i + 1, close)) })
					i = end + 1
					continue
				}
			}
		}
		if (ch === '<') {
			const end = text.indexOf('>', i + 1)
			if (end > 0) {
				const inner = text.substring(i + 1, end)
				if (/^(https?:\/\/|mailto:)/i.test(inner) && /\s/.test(inner) === false) {
					flush()
					nodes.push({ type: 'link', url: inner, children: [{ type: 'text', text: inner }] })
					i = end + 1
					continue
				}
			}
		}
		if (text.startsWith('~~', i)) {
			const taken = takeEmphasis(text, i, '~~')
			if (taken !== null) {
				flush()
				nodes.push({ type: 'strike', children: parseInline(taken[0]) })
				i = taken[1]
				continue
			}
		}
		if (text.startsWith('**', i) || text.startsWith('__', i)) {
			const taken = takeEmphasis(text, i, text.substring(i, i + 2))
			if (taken !== null) {
				flush()
				nodes.push({ type: 'bold', children: parseInline(taken[0]) })
				i = taken[1]
				continue
			}
		}
		if (ch === '*' || ch === '_') {
			const taken = takeEmphasis(text, i, ch)
			if (taken !== null) {
				flush()
				nodes.push({ type: 'italic', children: parseInline(taken[0]) })
				i = taken[1]
				continue
			}
		}
		buf += ch
		i++
	}
	flush()
	return nodes
}

/* ------------------------------ 块级解析 ------------------------------ */

/** 表格行拆分为单元格文本数组 */
const splitTableRow = (line: string): string[] => {
	let row = line.trim()
	if (row.startsWith('|')) row = row.substring(1)
	if (row.endsWith('|')) row = row.substring(0, row.length - 1)
	const cells: string[] = []
	let cur = ''
	for (let i = 0; i < row.length; i++) {
		const c = row[i]
		if (c === '\\' && i + 1 < row.length && row[i + 1] === '|') {
			cur += '|'
			i++
			continue
		}
		if (c === '|') {
			cells.push(cur.trim())
			cur = ''
			continue
		}
		cur += c
	}
	cells.push(cur.trim())
	return cells
}

/** 解析分隔行得到对齐数组 */
const parseAligns = (line: string): MdAlign[] => {
	return splitTableRow(line).map((cell) => {
		const left = cell.startsWith(':')
		const right = cell.endsWith(':')
		if (left && right) return 'center'
		if (right) return 'right'
		if (left) return 'left'
		return ''
	})
}

interface ListFrame {
	indent: number
	ordered: boolean
	node: MdNode
}

/** 解析列表行序列（已去掉空行），返回 list 节点 */
const buildList = (lines: string[]): MdNode => {
	const first = lines[0]
	const firstMatch = UL_RE.exec(first) ?? OL_RE.exec(first)
	const rootOrdered = OL_RE.test(first)
	const rootIndent = firstMatch !== null ? firstMatch[1].length : 0
	const root: MdNode = { type: 'list', ordered: rootOrdered, start: rootOrdered ? parseInt(OL_RE.exec(first)![2], 10) : 1, children: [] }
	const stack: ListFrame[] = [{ indent: rootIndent, ordered: rootOrdered, node: root }]
	for (const raw of lines) {
		const ul = UL_RE.exec(raw)
		const ol = ul === null ? OL_RE.exec(raw) : null
		const match = ul ?? ol
		if (match === null) continue
		const indent = match[1].length
		const ordered = ol !== null
		let content = match[3]
		// 任务项
		let task = false
		let checked = false
		const taskMatch = TASK_RE.exec(content)
		if (!ordered && taskMatch !== null) {
			task = true
			checked = taskMatch[1] !== ' '
			content = taskMatch[2]
		}
		// 回退到匹配缩进的栈帧
		while (stack.length > 1 && indent < stack[stack.length - 1].indent) stack.pop()
		const top = stack[stack.length - 1]
		if (indent > top.indent) {
			const child: MdNode = { type: 'list', ordered, start: ordered ? parseInt(match[2], 10) : 1, children: [] }
			const parentChildren = top.node.children!
			if (parentChildren.length > 0) {
				const last = parentChildren[parentChildren.length - 1]
				last.children = last.children ?? []
				last.children.push(child)
				stack.push({ indent, ordered, node: child })
				child.children!.push({ type: 'listItem', task, checked, inline: parseInline(content) })
				continue
			}
		}
		top.node.children!.push({ type: 'listItem', task, checked, inline: parseInline(content) })
	}
	return root
}

/** 解析整篇 Markdown */
export function parseMarkdown(source: string): MdNode[] {
	const lines = source.replace(/\r\n?/g, '\n').split('\n')
	const blocks: MdNode[] = []
	let i = 0
	const n = lines.length

	while (i < n) {
		const line = lines[i]
		if (line.trim() === '') {
			i++
			continue
		}
		// 围栏代码块
		const fence = FENCE_RE.exec(line)
		if (fence !== null) {
			const marker = fence[1]
			const lang = fence[2]
			const body: string[] = []
			i++
			while (i < n && !lines[i].trim().startsWith(marker)) {
				body.push(lines[i])
				i++
			}
			if (i < n) i++
			blocks.push({ type: 'code', lang, body: body.join('\n') })
			continue
		}
		// 标题
		const heading = HEADING_RE.exec(line)
		if (heading !== null) {
			blocks.push({ type: 'heading', level: heading[1].length, inline: parseInline(heading[2]) })
			i++
			continue
		}
		// 分隔线
		if (HR_RE.test(line)) {
			blocks.push({ type: 'hr' })
			i++
			continue
		}
		// 引用
		if (QUOTE_RE.test(line)) {
			const inner: string[] = []
			while (i < n && QUOTE_RE.test(lines[i])) {
				inner.push(QUOTE_RE.exec(lines[i])![1])
				i++
			}
			blocks.push({ type: 'quote', children: parseMarkdown(inner.join('\n')) })
			continue
		}
		// 列表
		if (UL_RE.test(line) || OL_RE.test(line)) {
			const items: string[] = []
			while (i < n && (UL_RE.test(lines[i]) || OL_RE.test(lines[i]))) {
				items.push(lines[i])
				i++
			}
			blocks.push(buildList(items))
			continue
		}
		// 表格：当前行含 | 且下一行是分隔行
		if (line.indexOf('|') >= 0 && i + 1 < n && TABLE_SEP_RE.test(lines[i + 1]) && lines[i + 1].indexOf('-') >= 0) {
			const head = splitTableRow(line).map((c) => parseInline(c))
			const aligns = parseAligns(lines[i + 1])
			i += 2
			const rows: MdInline[][][] = []
			while (i < n && lines[i].trim() !== '' && lines[i].indexOf('|') >= 0) {
				rows.push(splitTableRow(lines[i]).map((c) => parseInline(c)))
				i++
			}
			blocks.push({ type: 'table', head, aligns, rows })
			continue
		}
		// 段落：连续非空行直到块级起始
		const para: string[] = [line]
		i++
		while (
			i < n &&
			lines[i].trim() !== '' &&
			!HEADING_RE.test(lines[i]) &&
			!HR_RE.test(lines[i]) &&
			!QUOTE_RE.test(lines[i]) &&
			!UL_RE.test(lines[i]) &&
			!OL_RE.test(lines[i]) &&
			FENCE_RE.exec(lines[i]) === null
		) {
			para.push(lines[i])
			i++
		}
		blocks.push({ type: 'paragraph', inline: parseInline(para.join('\n')) })
	}
	return blocks
}

/** 行内节点树纯文本（用于复制 / 无渲染场景） */
export function inlineToPlainText(nodes: MdInline[]): string {
	return nodes
		.map((node) => {
			if (node.type === 'text' || node.type === 'inlineCode') return node.text ?? ''
			if (node.type === 'image') return node.alt ?? ''
			return inlineToPlainText(node.children ?? [])
		})
		.join('')
}

/** 节点树纯文本（用于复制 / 无渲染场景） */
export function mdToPlainText(source: string): string {
	return parseMarkdown(source)
		.map((block) => {
			if (block.type === 'code') return block.body ?? ''
			if (block.type === 'hr') return ''
			if (block.type === 'quote' || block.type === 'list') return mdToPlainText('')
			if (block.inline !== undefined) return inlineToPlainText(block.inline)
			return ''
		})
		.join('\n')
}

/** 判断是否为列表项节点 */
export const isListItem = (node: MdNode): node is MdListItem => node.type === 'listItem'
