import { describe, it, expect } from 'vitest'
import { parseXlsx, unzip, isXlsxParseSupported } from '../../uni_modules/xq-ui/libs/function/xlsx'

/** CRC-32（ZIP 条目需要；本测试用存储条目 method=0，其实不校验 CRC，但保持结构完整） */
const CRC_TABLE = (() => {
	const table = new Uint32Array(256)
	for (let n = 0; n < 256; n++) {
		let c = n
		for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
		table[n] = c >>> 0
	}
	return table
})()

const crc32 = (bytes: Uint8Array): number => {
	let c = 0xffffffff
	for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
	return (c ^ 0xffffffff) >>> 0
}

const encoder = new TextEncoder()

interface ZipInput {
	name: string
	data: string
}

/** 构造存储（method=0）ZIP：本地记录 + 中央目录 + EOCD */
const buildZip = (entries: ZipInput[]): Uint8Array => {
	const locals: Uint8Array[] = []
	const central: Uint8Array[] = []
	const offsets: number[] = []
	let pos = 0
	for (const e of entries) {
		const nameBytes = encoder.encode(e.name)
		const dataBytes = encoder.encode(e.data)
		const crc = crc32(dataBytes)
		const local = new Uint8Array(30 + nameBytes.length + dataBytes.length)
		const dv = new DataView(local.buffer)
		dv.setUint32(0, 0x04034b50, true)
		dv.setUint16(4, 20, true) // version needed
		dv.setUint16(8, 0, true) // method = store
		dv.setUint16(10, 0, true) // time
		dv.setUint16(12, 0x0000, true) // date
		dv.setUint32(14, crc, true)
		dv.setUint32(18, dataBytes.length, true) // comp size
		dv.setUint32(22, dataBytes.length, true) // uncomp size
		dv.setUint16(26, nameBytes.length, true)
		local.set(nameBytes, 30)
		local.set(dataBytes, 30 + nameBytes.length)
		offsets.push(pos)
		pos += local.length
		locals.push(local)

		const cen = new Uint8Array(46 + nameBytes.length)
		const cv = new DataView(cen.buffer)
		cv.setUint32(0, 0x02014b50, true)
		cv.setUint16(10, 0, true) // method
		cv.setUint32(20, dataBytes.length, true)
		cv.setUint32(24, dataBytes.length, true)
		cv.setUint16(28, nameBytes.length, true)
		cv.setUint32(42, offsets[offsets.length - 1], true)
		cen.set(nameBytes, 46)
		central.push(cen)
	}
	const centralSize = central.reduce((s, c) => s + c.length, 0)
	const centralOffset = pos
	const eocd = new Uint8Array(22)
	const ev = new DataView(eocd.buffer)
	ev.setUint32(0, 0x06054b50, true)
	ev.setUint16(8, entries.length, true)
	ev.setUint16(10, entries.length, true)
	ev.setUint32(12, centralSize, true)
	ev.setUint32(16, centralOffset, true)
	const all = [...locals, ...central, eocd]
	const total = all.reduce((s, c) => s + c.length, 0)
	const out = new Uint8Array(total)
	let o = 0
	for (const part of all) {
		out.set(part, o)
		o += part.length
	}
	return out
}

describe('unzip', () => {
	it('解包存储型 ZIP，按名称取条目', async () => {
		const bytes = buildZip([
			{ name: 'a.txt', data: 'hello' },
			{ name: 'xl/workbook.xml', data: '<workbook/>' },
		])
		const files = await unzip(bytes)
		expect(decoder(files.get('a.txt'))).toBe('hello')
		expect(decoder(files.get('xl/workbook.xml'))).toBe('<workbook/>')
		expect(files.get('missing')).toBeUndefined()
	})

	it('非 ZIP 字节抛错', async () => {
		const bytes = encoder.encode('plain text file, not a zip')
		await expect(unzip(bytes)).rejects.toThrow()
	})
})

const decoder = (bytes?: Uint8Array): string => (bytes === undefined ? '' : new TextDecoder().decode(bytes))

describe('parseXlsx', () => {
	it('解析共享字符串与数字单元格，首行为表头', async () => {
		const bytes = buildZip([
			{
				name: 'xl/workbook.xml',
				data: `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="工资表" sheetId="1" r:id="rId1"/></sheets></workbook>`,
			},
			{
				name: 'xl/_rels/workbook.xml.rels',
				data: `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
			},
			{
				name: 'xl/sharedStrings.xml',
				data: `<sst xmlns="x"><si><t>姓名</t></si><si><t>部门</t></si><si><t>张三</t></si><si><t>研发</t></si></sst>`,
			},
			{
				name: 'xl/worksheets/sheet1.xml',
				data: `<worksheet xmlns="x"><sheetData>
					<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>
					<row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2" t="s"><v>3</v></c><c r="C2"><v>20000</v></c></row>
				</sheetData></worksheet>`,
			},
		])
		const result = await parseXlsx(bytes)
		expect(result.sheets.length).toBe(1)
		expect(result.sheets[0].name).toBe('工资表')
		// 第二行有 3 列，表头按全表最大宽度补空
		expect(result.sheets[0].head).toEqual(['姓名', '部门', ''])
		expect(result.sheets[0].rows).toEqual([['张三', '研发', '20000']])
	})

	it('inlineStr 与布尔单元格', async () => {
		const bytes = buildZip([
			{ name: 'xl/workbook.xml', data: `<workbook><sheets><sheet name="S1" r:id="rId1"/></sheets></workbook>` },
			{ name: 'xl/_rels/workbook.xml.rels', data: `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>` },
			{
				name: 'xl/worksheets/sheet1.xml',
				data: `<worksheet><sheetData>
					<row r="1"><c r="A1" t="inlineStr"><is><t>直接文本</t></is></c><c r="B1" t="b"><v>1</v></c></row>
				</sheetData></worksheet>`,
			},
		])
		const result = await parseXlsx(bytes)
		expect(result.sheets[0].head).toEqual(['直接文本', 'TRUE'])
		expect(result.sheets[0].rows).toEqual([])
	})

	it('多 sheet 与稀疏单元格对齐', async () => {
		const bytes = buildZip([
			{
				name: 'xl/workbook.xml',
				data: `<workbook><sheets><sheet name="One" r:id="rId1"/><sheet name="Two" r:id="rId2"/></sheets></workbook>`,
			},
			{
				name: 'xl/_rels/workbook.xml.rels',
				data: `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>`,
			},
			{
				name: 'xl/worksheets/sheet1.xml',
				data: `<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>a</t></is></c><c r="C1" t="inlineStr"><is><t>c</t></is></c></row></sheetData></worksheet>`,
			},
			{
				name: 'xl/worksheets/sheet2.xml',
				data: `<worksheet><sheetData/></worksheet>`,
			},
		])
		const result = await parseXlsx(bytes)
		expect(result.sheets.map((s) => s.name)).toEqual(['One', 'Two'])
		// A1 / C1：B 列补空
		expect(result.sheets[0].head).toEqual(['a', '', 'c'])
		expect(result.sheets[1].head).toEqual([])
		expect(result.sheets[1].rows).toEqual([])
	})

	it('无 rels 时按 worksheets 目录兜底', async () => {
		const bytes = buildZip([
			{ name: 'xl/workbook.xml', data: `<workbook><sheets/></workbook>` },
			{
				name: 'xl/worksheets/sheet1.xml',
				data: `<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>兜底</t></is></c></row></sheetData></worksheet>`,
			},
		])
		const result = await parseXlsx(bytes)
		expect(result.sheets.length).toBe(1)
		expect(result.sheets[0].head).toEqual(['兜底'])
	})

	it('缺少 workbook.xml 抛错', async () => {
		const bytes = buildZip([{ name: 'other.xml', data: '<x/>' }])
		await expect(parseXlsx(bytes)).rejects.toThrow('Missing workbook.xml')
	})
})

describe('isXlsxParseSupported', () => {
	it('当前环境（Node 18+ / 浏览器）返回 true', () => {
		expect(isXlsxParseSupported()).toBe(typeof DecompressionStream !== 'undefined')
	})
})
