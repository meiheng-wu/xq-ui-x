/**
 * CSV 解析（纯 TS，无平台依赖），遵循 RFC 4180 基础规则：
 * - 逗号分隔，双引号包裹可含逗号 / 换行，引号内 "" 表示一个引号
 * - 支持 \r\n / \n / \r 换行
 * - 自动识别分隔符：默认逗号；若首行分号 / 制表符数量明显多于逗号则切换
 */

export interface CsvResult {
	/** 表头行 */
	head: string[]
	/** 数据行 */
	rows: string[][]
}

/** 单行 CSV 拆分（处理引号） */
export function parseCsvLine(line: string, delimiter: string = ','): string[] {
	const cells: string[] = []
	let cur = ''
	let inQuotes = false
	for (let i = 0; i < line.length; i++) {
		const c = line[i]
		if (inQuotes) {
			if (c === '"') {
				if (line[i + 1] === '"') {
					cur += '"'
					i++
				} else {
					inQuotes = false
				}
			} else {
				cur += c
			}
			continue
		}
		if (c === '"' && cur === '') {
			inQuotes = true
			continue
		}
		if (c === delimiter) {
			cells.push(cur)
			cur = ''
			continue
		}
		cur += c
	}
	cells.push(cur)
	return cells
}

/** 推断分隔符：统计首行各候选分隔符出现次数，取最多者（至少 2 个），否则默认逗号 */
export function detectDelimiter(firstLine: string): string {
	const candidates = [',', ';', '\t', '|']
	let best = ','
	let bestCount = 0
	for (const d of candidates) {
		let count = 0
		let idx = firstLine.indexOf(d)
		while (idx >= 0) {
			count++
			idx = firstLine.indexOf(d, idx + 1)
		}
		if (count > bestCount) {
			bestCount = count
			best = d
		}
	}
	return bestCount >= 2 ? best : ','
}

/** 解析 CSV 文本（含引号内换行的完整处理） */
export function parseCsv(source: string, delimiter: string = ''): CsvResult {
	const sep = delimiter !== '' ? delimiter : detectDelimiter(source.split(/\r?\n/)[0] ?? '')
	// 先按引号外换行切分物理记录
	const records: string[] = []
	let cur = ''
	let inQuotes = false
	for (let i = 0; i < source.length; i++) {
		const c = source[i]
		if (c === '"') {
			if (inQuotes && source[i + 1] === '"') {
				cur += '""'
				i++
			} else {
				inQuotes = !inQuotes
				cur += c
			}
			continue
		}
		if (!inQuotes && (c === '\n' || c === '\r')) {
			if (c === '\r' && source[i + 1] === '\n') i++
			records.push(cur)
			cur = ''
			continue
		}
		cur += c
	}
	if (cur.trim() !== '') records.push(cur)
	const table = records.filter((r) => r.trim() !== '').map((r) => parseCsvLine(r, sep))
	return { head: table[0] ?? [], rows: table.slice(1) }
}

/** 二维表转 CSV 文本 */
export function toCsv(rows: string[][], delimiter: string = ','): string {
	const esc = (cell: string): string => {
		if (cell.indexOf(delimiter) >= 0 || cell.indexOf('"') >= 0 || cell.indexOf('\n') >= 0) {
			return `"${cell.replace(/"/g, '""')}"`
		}
		return cell
	}
	return rows.map((r) => r.map(esc).join(delimiter)).join('\n')
}
