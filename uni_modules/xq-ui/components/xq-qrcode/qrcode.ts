/**
 * QR Code 编码器（纯 TypeScript，无第三方依赖）。
 *
 * 移植自 qrcode-generator（MIT License, Copyright (c) 2009 Kazuhiko Arase），
 * 仅保留 8-bit Byte 模式并内置 UTF-8 编码，支持版本 1-40 自动选择与 L/M/Q/H 纠错级别。
 *
 * 用法：
 * ```ts
 * const matrix = createQrMatrix('https://example.com', 'M')
 * // matrix: boolean[][]，true 表示深色模块
 * ```
 *
 * 'QR Code' 是 DENSO WAVE INCORPORATED 的注册商标。
 */

/** 纠错级别：L 约 7% / M 约 15% / Q 约 25% / H 约 30% 可修正 */
export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

/** 模式编号（仅用 8-bit Byte） */
const MODE_8BIT_BYTE = 1 << 2

/** 纠错级别编号（写入格式信息用） */
const EC_LEVEL_CODE: Record<QrErrorCorrectionLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

const PAD0 = 0xec
const PAD1 = 0x11

/* ------------------------------ GF(256) 运算 ------------------------------ */

const EXP_TABLE = new Array<number>(256)
const LOG_TABLE = new Array<number>(256)

for (let i = 0; i < 8; i++) EXP_TABLE[i] = 1 << i
for (let i = 8; i < 256; i++) {
	EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8]
}
for (let i = 0; i < 255; i++) LOG_TABLE[EXP_TABLE[i]] = i

const glog = (n: number): number => {
	if (n < 1) throw new Error(`glog(${n})`)
	return LOG_TABLE[n]
}

const gexp = (n: number): number => {
	while (n < 0) n += 255
	while (n >= 256) n -= 255
	return EXP_TABLE[n]
}

/* ------------------------------ 多项式（Reed-Solomon） ------------------------------ */

interface QrPolynomial {
	getAt(index: number): number
	getLength(): number
	multiply(e: QrPolynomial): QrPolynomial
	mod(e: QrPolynomial): QrPolynomial
}

const createPolynomial = (num: number[], shift: number): QrPolynomial => {
	// 去前导 0 后整体左移 shift 位
	let offset = 0
	while (offset < num.length && num[offset] === 0) offset += 1
	const coefficients: number[] = new Array(num.length - offset + shift)
	for (let i = 0; i < num.length - offset; i++) coefficients[i] = num[i + offset]

	const poly: QrPolynomial = {
		getAt: (index) => coefficients[index],
		getLength: () => coefficients.length,
		multiply(e) {
			const result = new Array<number>(poly.getLength() + e.getLength() - 1).fill(0)
			for (let i = 0; i < poly.getLength(); i++) {
				for (let j = 0; j < e.getLength(); j++) {
					result[i + j] ^= gexp(glog(poly.getAt(i)) + glog(e.getAt(j)))
				}
			}
			return createPolynomial(result, 0)
		},
		mod(e) {
			if (poly.getLength() - e.getLength() < 0) return poly
			const ratio = glog(poly.getAt(0)) - glog(e.getAt(0))
			const numCopy = new Array<number>(poly.getLength())
			for (let i = 0; i < poly.getLength(); i++) numCopy[i] = poly.getAt(i)
			for (let i = 0; i < e.getLength(); i++) {
				numCopy[i] ^= gexp(glog(e.getAt(i)) + ratio)
			}
			return createPolynomial(numCopy, 0).mod(e)
		},
	}
	return poly
}

const getErrorCorrectPolynomial = (errorCorrectLength: number): QrPolynomial => {
	let a = createPolynomial([1], 0)
	for (let i = 0; i < errorCorrectLength; i++) {
		a = a.multiply(createPolynomial([1, gexp(i)], 0))
	}
	return a
}

/* ------------------------------ 位缓冲区 ------------------------------ */

class BitBuffer {
	private buffer: number[] = []
	private length = 0

	getBuffer(): number[] {
		return this.buffer
	}

	getLengthInBits(): number {
		return this.length
	}

	put(num: number, length: number): void {
		for (let i = 0; i < length; i++) {
			this.putBit(((num >>> (length - i - 1)) & 1) === 1)
		}
	}

	putBit(bit: boolean): void {
		const bufIndex = Math.floor(this.length / 8)
		if (this.buffer.length <= bufIndex) this.buffer.push(0)
		if (bit) this.buffer[bufIndex] |= 0x80 >>> (this.length % 8)
		this.length += 1
	}
}

/* ------------------------------ 工具表 ------------------------------ */

/** 版本 1-40 的位置探测（对齐）图案坐标表 */
const PATTERN_POSITION_TABLE: number[][] = [
	[],
	[6, 18],
	[6, 22],
	[6, 26],
	[6, 30],
	[6, 34],
	[6, 22, 38],
	[6, 24, 42],
	[6, 26, 46],
	[6, 28, 50],
	[6, 30, 54],
	[6, 32, 58],
	[6, 34, 62],
	[6, 26, 46, 66],
	[6, 26, 48, 70],
	[6, 26, 50, 74],
	[6, 30, 54, 78],
	[6, 30, 56, 82],
	[6, 30, 58, 86],
	[6, 34, 62, 90],
	[6, 28, 50, 72, 94],
	[6, 26, 50, 74, 98],
	[6, 30, 54, 78, 102],
	[6, 28, 54, 80, 106],
	[6, 32, 58, 84, 110],
	[6, 30, 58, 86, 114],
	[6, 34, 62, 90, 118],
	[6, 26, 50, 74, 98, 122],
	[6, 30, 54, 78, 102, 126],
	[6, 26, 52, 78, 104, 130],
	[6, 30, 56, 82, 108, 134],
	[6, 34, 60, 86, 112, 138],
	[6, 30, 58, 86, 114, 142],
	[6, 34, 62, 90, 118, 146],
	[6, 30, 54, 78, 102, 126, 150],
	[6, 24, 50, 76, 102, 128, 154],
	[6, 28, 54, 80, 106, 132, 158],
	[6, 32, 58, 84, 110, 136, 162],
	[6, 26, 54, 82, 110, 138, 166],
	[6, 30, 58, 86, 114, 142, 170],
]

const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0)
const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0)
const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1)

const getBCHDigit = (data: number): number => {
	let digit = 0
	let d = data
	while (d !== 0) {
		digit += 1
		d >>>= 1
	}
	return digit
}

/** 格式信息（纠错级别 + 掩码）BCH 编码 */
const getBCHTypeInfo = (data: number): number => {
	let d = data << 10
	while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
		d ^= G15 << (getBCHDigit(d) - getBCHDigit(G15))
	}
	return ((data << 10) | d) ^ G15_MASK
}

/** 版本信息（版本 7+）BCH 编码 */
const getBCHTypeNumber = (data: number): number => {
	let d = data << 12
	while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
		d ^= G18 << (getBCHDigit(d) - getBCHDigit(G18))
	}
	return (data << 12) | d
}

const getLengthInBits = (mode: number, type: number): number => {
	if (mode !== MODE_8BIT_BYTE) throw new Error(`mode:${mode}`)
	if (type >= 1 && type < 10) return 8
	if (type < 27) return 16
	if (type < 41) return 16
	throw new Error(`type:${type}`)
}

/* ------------------------------ RS 分块表 ------------------------------ */

/**
 * RS 分块表：每个版本 4 行，按 L/M/Q/H 排列。
 * 每行是 [count, totalCount, dataCount] 的若干组：count 个块，每块 total 个码字其中 data 个数据码字。
 */
const RS_BLOCK_TABLE: number[][] = [
	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],
	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],
	// 4
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	// 7
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	// 10
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],
	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],
	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],
	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],
	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],
	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12, 7, 37, 13],
	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],
	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],
	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],
	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],
	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],
	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],
	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],
	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],
	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],
	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],
	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],
	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],
	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],
	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],
	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],
	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],
	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],
	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],
	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],
	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],
	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],
	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],
	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],
	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],
	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16],
]

interface RsBlock {
	totalCount: number
	dataCount: number
}

const getRSBlocks = (typeNumber: number, level: QrErrorCorrectionLevel): RsBlock[] => {
	const index = (typeNumber - 1) * 4 + ({ L: 0, M: 1, Q: 2, H: 3 } as Record<string, number>)[level]
	const rsBlock = RS_BLOCK_TABLE[index]
	if (!rsBlock) throw new Error(`bad rs block @ typeNumber:${typeNumber}/level:${level}`)

	const list: RsBlock[] = []
	for (let i = 0; i < rsBlock.length / 3; i++) {
		const count = rsBlock[i * 3 + 0]
		const totalCount = rsBlock[i * 3 + 1]
		const dataCount = rsBlock[i * 3 + 2]
		for (let j = 0; j < count; j++) list.push({ totalCount, dataCount })
	}
	return list
}

/* ------------------------------ 掩码函数 ------------------------------ */

const getMaskFunction = (maskPattern: number): ((i: number, j: number) => boolean) => {
	switch (maskPattern) {
		case 0:
			return (i, j) => (i + j) % 2 === 0
		case 1:
			return (i) => i % 2 === 0
		case 2:
			return (_i, j) => j % 3 === 0
		case 3:
			return (i, j) => (i + j) % 3 === 0
		case 4:
			return (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0
		case 5:
			return (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0
		case 6:
			return (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0
		case 7:
			return (i, j) => (((i * j) % 3) + ((i + j) % 2)) % 2 === 0
		default:
			throw new Error(`bad maskPattern:${maskPattern}`)
	}
}

/* ------------------------------ UTF-8 字节 ------------------------------ */

/** 字符串 → UTF-8 字节数组（含代理对处理） */
const stringToUtf8Bytes = (s: string): number[] => {
	const bytes: number[] = []
	for (let i = 0; i < s.length; i++) {
		let charcode = s.charCodeAt(i)
		if (charcode < 0x80) {
			bytes.push(charcode)
		} else if (charcode < 0x800) {
			bytes.push(0xc0 | (charcode >> 6), 0x80 | (charcode & 0x3f))
		} else if (charcode < 0xd800 || charcode >= 0xe000) {
			bytes.push(0xe0 | (charcode >> 12), 0x80 | ((charcode >> 6) & 0x3f), 0x80 | (charcode & 0x3f))
		} else {
			// 代理对：0x10000-0x10FFFF
			i += 1
			charcode = 0x10000 + (((charcode & 0x3ff) << 10) | (s.charCodeAt(i) & 0x3ff))
			bytes.push(
				0xf0 | (charcode >> 18),
				0x80 | ((charcode >> 12) & 0x3f),
				0x80 | ((charcode >> 6) & 0x3f),
				0x80 | (charcode & 0x3f),
			)
		}
	}
	return bytes
}

/* ------------------------------ 矩阵生成 ------------------------------ */

export interface QrResult {
	/** 矩阵尺寸（moduleCount × moduleCount），true 为深色 */
	modules: boolean[][]
	/** 模块数（4 * version + 17） */
	moduleCount: number
	/** 实际使用的版本（1-40） */
	version: number
	/** 使用的纠错级别 */
	level: QrErrorCorrectionLevel
	/** 使用的掩码图案编号（0-7） */
	maskPattern: number
}

class QrModel {
	private typeNumber: number
	private level: QrErrorCorrectionLevel
	private modules: Array<Array<boolean | null>> = []
	private moduleCount = 0
	private dataCache: number[] | null = null
	private dataList: number[][] = [] // 每段数据为 UTF-8 字节
	private usedMaskPattern = 0

	constructor(typeNumber: number, level: QrErrorCorrectionLevel) {
		this.typeNumber = typeNumber
		this.level = level
	}

	addBytes(bytes: number[]): void {
		this.dataList.push(bytes)
		this.dataCache = null
	}

	getModuleCount(): number {
		return this.moduleCount
	}

	getUsedMaskPattern(): number {
		return this.usedMaskPattern
	}

	isDark(row: number, col: number): boolean {
		const v = this.modules[row][col]
		return v === true
	}

	make(): void {
		if (this.typeNumber < 1) {
			// 自动选版：从 1 开始找到能装下全部数据的最小版本
			let typeNumber = 1
			for (; typeNumber < 40; typeNumber++) {
				const rsBlocks = getRSBlocks(typeNumber, this.level)
				const buffer = new BitBuffer()
				for (let i = 0; i < this.dataList.length; i++) {
					const bytes = this.dataList[i]
					buffer.put(MODE_8BIT_BYTE, 4)
					buffer.put(bytes.length, getLengthInBits(MODE_8BIT_BYTE, typeNumber))
					for (let k = 0; k < bytes.length; k++) buffer.put(bytes[k], 8)
				}
				let totalDataCount = 0
				for (let i = 0; i < rsBlocks.length; i++) totalDataCount += rsBlocks[i].dataCount
				if (buffer.getLengthInBits() <= totalDataCount * 8) break
			}
			this.typeNumber = typeNumber
		}
		const maskPattern = this.getBestMaskPattern()
		this.usedMaskPattern = maskPattern
		this.makeImpl(false, maskPattern)
	}

	private makeImpl(test: boolean, maskPattern: number): void {
		this.moduleCount = this.typeNumber * 4 + 17
		this.modules = new Array<Array<boolean | null>>(this.moduleCount)
		for (let row = 0; row < this.moduleCount; row++) {
			this.modules[row] = new Array<boolean | null>(this.moduleCount).fill(null)
		}

		this.setupPositionProbePattern(0, 0)
		this.setupPositionProbePattern(this.moduleCount - 7, 0)
		this.setupPositionProbePattern(0, this.moduleCount - 7)
		this.setupPositionAdjustPattern()
		this.setupTimingPattern()
		this.setupTypeInfo(test, maskPattern)
		if (this.typeNumber >= 7) this.setupTypeNumber(test)

		if (this.dataCache == null) {
			this.dataCache = this.createData()
		}
		this.mapData(this.dataCache, maskPattern)
	}

	private setupPositionProbePattern(row: number, col: number): void {
		for (let r = -1; r <= 7; r++) {
			if (row + r <= -1 || this.moduleCount <= row + r) continue
			for (let c = -1; c <= 7; c++) {
				if (col + c <= -1 || this.moduleCount <= col + c) continue
				if (
					(0 <= r && r <= 6 && (c === 0 || c === 6)) ||
					(0 <= c && c <= 6 && (r === 0 || r === 6)) ||
					(2 <= r && r <= 4 && 2 <= c && c <= 4)
				) {
					this.modules[row + r][col + c] = true
				} else {
					this.modules[row + r][col + c] = false
				}
			}
		}
	}

	private setupPositionAdjustPattern(): void {
		const pos = PATTERN_POSITION_TABLE[this.typeNumber - 1]
		for (let i = 0; i < pos.length; i++) {
			for (let j = 0; j < pos.length; j++) {
				const row = pos[i]
				const col = pos[j]
				if (this.modules[row][col] != null) continue
				for (let r = -2; r <= 2; r++) {
					for (let c = -2; c <= 2; c++) {
						if (r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0)) {
							this.modules[row + r][col + c] = true
						} else {
							this.modules[row + r][col + c] = false
						}
					}
				}
			}
		}
	}

	private setupTimingPattern(): void {
		for (let r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] != null) continue
			this.modules[r][6] = r % 2 === 0
		}
		for (let c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] != null) continue
			this.modules[6][c] = c % 2 === 0
		}
	}

	private setupTypeInfo(test: boolean, maskPattern: number): void {
		const data = (EC_LEVEL_CODE[this.level] << 3) | maskPattern
		const bits = getBCHTypeInfo(data)

		// 竖向
		for (let i = 0; i < 15; i++) {
			const mod = !test && ((bits >> i) & 1) === 1
			if (i < 6) {
				this.modules[i][8] = mod
			} else if (i < 8) {
				this.modules[i + 1][8] = mod
			} else {
				this.modules[this.moduleCount - 15 + i][8] = mod
			}
		}

		// 横向
		for (let i = 0; i < 15; i++) {
			const mod = !test && ((bits >> i) & 1) === 1
			if (i < 8) {
				this.modules[8][this.moduleCount - i - 1] = mod
			} else if (i < 9) {
				this.modules[8][15 - i - 1 + 1] = mod
			} else {
				this.modules[8][15 - i - 1] = mod
			}
		}

		// 暗模块（固定）
		this.modules[this.moduleCount - 8][8] = !test
	}

	private setupTypeNumber(test: boolean): void {
		const bits = getBCHTypeNumber(this.typeNumber)

		for (let i = 0; i < 18; i++) {
			const mod = !test && ((bits >> i) & 1) === 1
			this.modules[Math.floor(i / 3)][(i % 3) + this.moduleCount - 8 - 3] = mod
		}
		for (let i = 0; i < 18; i++) {
			const mod = !test && ((bits >> i) & 1) === 1
			this.modules[(i % 3) + this.moduleCount - 8 - 3][Math.floor(i / 3)] = mod
		}
	}

	private getBestMaskPattern(): number {
		let minLostPoint = 0
		let pattern = 0
		for (let i = 0; i < 8; i++) {
			this.makeImpl(true, i)
			const lostPoint = this.getLostPoint()
			if (i === 0 || minLostPoint > lostPoint) {
				minLostPoint = lostPoint
				pattern = i
			}
		}
		return pattern
	}

	private getLostPoint(): number {
		const moduleCount = this.moduleCount
		let lostPoint = 0

		// 规则 1：同色相邻模块
		for (let row = 0; row < moduleCount; row++) {
			for (let col = 0; col < moduleCount; col++) {
				let sameCount = 0
				const dark = this.isDark(row, col)
				for (let r = -1; r <= 1; r++) {
					if (row + r < 0 || moduleCount <= row + r) continue
					for (let c = -1; c <= 1; c++) {
						if (col + c < 0 || moduleCount <= col + c) continue
						if (r === 0 && c === 0) continue
						if (dark === this.isDark(row + r, col + c)) sameCount += 1
					}
				}
				if (sameCount > 5) lostPoint += 3 + sameCount - 5
			}
		}

		// 规则 2：2x2 同色块
		for (let row = 0; row < moduleCount - 1; row++) {
			for (let col = 0; col < moduleCount - 1; col++) {
				let count = 0
				if (this.isDark(row, col)) count += 1
				if (this.isDark(row + 1, col)) count += 1
				if (this.isDark(row, col + 1)) count += 1
				if (this.isDark(row + 1, col + 1)) count += 1
				if (count === 0 || count === 4) lostPoint += 3
			}
		}

		// 规则 3：1:1:3:1:1 特征串
		for (let row = 0; row < moduleCount; row++) {
			for (let col = 0; col < moduleCount - 6; col++) {
				if (
					this.isDark(row, col) &&
					!this.isDark(row, col + 1) &&
					this.isDark(row, col + 2) &&
					this.isDark(row, col + 3) &&
					this.isDark(row, col + 4) &&
					!this.isDark(row, col + 5) &&
					this.isDark(row, col + 6)
				) {
					lostPoint += 40
				}
			}
		}
		for (let col = 0; col < moduleCount; col++) {
			for (let row = 0; row < moduleCount - 6; row++) {
				if (
					this.isDark(row, col) &&
					!this.isDark(row + 1, col) &&
					this.isDark(row + 2, col) &&
					this.isDark(row + 3, col) &&
					this.isDark(row + 4, col) &&
					!this.isDark(row + 5, col) &&
					this.isDark(row + 6, col)
				) {
					lostPoint += 40
				}
			}
		}

		// 规则 4：深色模块占比
		let darkCount = 0
		for (let col = 0; col < moduleCount; col++) {
			for (let row = 0; row < moduleCount; row++) {
				if (this.isDark(row, col)) darkCount += 1
			}
		}
		const ratio = Math.abs((100 * darkCount) / moduleCount / moduleCount - 50) / 5
		lostPoint += ratio * 10

		return lostPoint
	}

	private createData(): number[] {
		const rsBlocks = getRSBlocks(this.typeNumber, this.level)
		const buffer = new BitBuffer()

		for (let i = 0; i < this.dataList.length; i++) {
			const bytes = this.dataList[i]
			buffer.put(MODE_8BIT_BYTE, 4)
			buffer.put(bytes.length, getLengthInBits(MODE_8BIT_BYTE, this.typeNumber))
			for (let k = 0; k < bytes.length; k++) buffer.put(bytes[k], 8)
		}

		let totalDataCount = 0
		for (let i = 0; i < rsBlocks.length; i++) totalDataCount += rsBlocks[i].dataCount

		if (buffer.getLengthInBits() > totalDataCount * 8) {
			throw new Error(`code length overflow. (${buffer.getLengthInBits()}>${totalDataCount * 8})`)
		}

		// 终止符
		if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
			buffer.put(0, 4)
		}

		// 补齐到字节
		while (buffer.getLengthInBits() % 8 !== 0) {
			buffer.putBit(false)
		}

		// 填充字节 0xEC / 0x11 交替
		while (true) {
			if (buffer.getLengthInBits() >= totalDataCount * 8) break
			buffer.put(PAD0, 8)
			if (buffer.getLengthInBits() >= totalDataCount * 8) break
			buffer.put(PAD1, 8)
		}

		return this.createBytes(buffer, rsBlocks)
	}

	private createBytes(buffer: BitBuffer, rsBlocks: RsBlock[]): number[] {
		let offset = 0
		let maxDcCount = 0
		let maxEcCount = 0

		const dcdata: number[][] = new Array(rsBlocks.length)
		const ecdata: number[][] = new Array(rsBlocks.length)

		for (let r = 0; r < rsBlocks.length; r++) {
			const dcCount = rsBlocks[r].dataCount
			const ecCount = rsBlocks[r].totalCount - dcCount
			maxDcCount = Math.max(maxDcCount, dcCount)
			maxEcCount = Math.max(maxEcCount, ecCount)

			dcdata[r] = new Array<number>(dcCount)
			for (let i = 0; i < dcdata[r].length; i++) {
				dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset]
			}
			offset += dcCount

			const rsPoly = getErrorCorrectPolynomial(ecCount)
			const rawPoly = createPolynomial(dcdata[r], rsPoly.getLength() - 1)
			const modPoly = rawPoly.mod(rsPoly)
			ecdata[r] = new Array<number>(rsPoly.getLength() - 1)
			for (let i = 0; i < ecdata[r].length; i++) {
				const modIndex = i + modPoly.getLength() - ecdata[r].length
				ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0
			}
		}

		let totalCodeCount = 0
		for (let i = 0; i < rsBlocks.length; i++) totalCodeCount += rsBlocks[i].totalCount

		const data = new Array<number>(totalCodeCount)
		let index = 0

		for (let i = 0; i < maxDcCount; i++) {
			for (let r = 0; r < rsBlocks.length; r++) {
				if (i < dcdata[r].length) {
					data[index] = dcdata[r][i]
					index += 1
				}
			}
		}
		for (let i = 0; i < maxEcCount; i++) {
			for (let r = 0; r < rsBlocks.length; r++) {
				if (i < ecdata[r].length) {
					data[index] = ecdata[r][i]
					index += 1
				}
			}
		}

		return data
	}

	private mapData(data: number[], maskPattern: number): void {
		let inc = -1
		let row = this.moduleCount - 1
		let bitIndex = 7
		let byteIndex = 0
		const maskFunc = getMaskFunction(maskPattern)

		for (let col = this.moduleCount - 1; col > 0; col -= 2) {
			if (col === 6) col -= 1

			while (true) {
				for (let c = 0; c < 2; c++) {
					if (this.modules[row][col - c] == null) {
						let dark = false
						if (byteIndex < data.length) {
							dark = ((data[byteIndex] >>> bitIndex) & 1) === 1
						}
						if (maskFunc(row, col - c)) dark = !dark
						this.modules[row][col - c] = dark
						bitIndex -= 1
						if (bitIndex === -1) {
							byteIndex += 1
							bitIndex = 7
						}
					}
				}

				row += inc
				if (row < 0 || this.moduleCount <= row) {
					row -= inc
					inc = -inc
					break
				}
			}
		}
	}
}

/**
 * 生成 QR 矩阵。
 *
 * @param value 二维码内容（UTF-8）
 * @param level 纠错级别，默认 'M'
 * @param typeNumber 指定版本（1-40）；0 表示按内容自动选择最小版本
 * @throws 内容超长 / 非法版本时抛错
 */
export const createQrMatrix = (
	value: string,
	level: QrErrorCorrectionLevel = 'M',
	typeNumber = 0,
): QrResult => {
	const model = new QrModel(typeNumber, level)
	model.addBytes(stringToUtf8Bytes(value))
	model.make()

	const moduleCount = model.getModuleCount()
	const modules: boolean[][] = new Array(moduleCount)
	for (let row = 0; row < moduleCount; row++) {
		modules[row] = new Array<boolean>(moduleCount)
		for (let col = 0; col < moduleCount; col++) {
			modules[row][col] = model.isDark(row, col)
		}
	}

	return {
		modules,
		moduleCount,
		version: typeNumber > 0 ? typeNumber : (moduleCount - 17) / 4,
		level,
		maskPattern: model.getUsedMaskPattern(),
	}
}
