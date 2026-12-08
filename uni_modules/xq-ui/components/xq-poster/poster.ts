/**
 * 分享海报的纯逻辑层：文本排版 + 布局计算 + canvas 绘制。
 *
 * 全部坐标都在「逻辑画布」空间内计算（默认 750 × 1000），调用方负责把真实像素
 * 映射到该空间（Web 改 canvas.width/height；App 端 canvas 宽高只读，用 ctx.scale 放大）。
 *
 * 不做任何 DOM / uni API 调用，可被单测直接引用。
 */
import { createQrMatrix, type QrErrorCorrectionLevel } from '../xq-qrcode/qrcode'
import type { XqPosterType } from './types'

/** 逻辑画布宽度（设计稿口径，750 = 主流设计稿宽） */
export const POSTER_WIDTH = 750

/** 逻辑画布高度 */
export const POSTER_HEIGHT = 1000

/** 海报四周内边距 */
export const POSTER_PADDING = 48

/** 各风格对应的强调色（价格 / 标签 / 二维码） */
export const POSTER_TYPE_COLORS: Record<XqPosterType, { accent: string }> = {
	default: { accent: '#4080ff' },
	primary: { accent: '#4080ff' },
	success: { accent: '#18b668' },
	warning: { accent: '#ff9f1a' },
	error: { accent: '#fa5151' },
}

/** 海报数据（与组件 props 一一对应，便于在非组件环境复用） */
export interface XqPosterData {
	/** 主标题 */
	title: string
	/** 副标题 / 描述 */
	desc?: string
	/** 商品图 / 封面图地址，空串不绘制 */
	imageUrl?: string
	/** 现价，空串不绘制 */
	price?: string
	/** 原价（划线价），空串不绘制 */
	originalPrice?: string
	/** 标签文案列表，最多渲染 3 个 */
	tags?: string[]
	/** 二维码内容 */
	qrcodeValue: string
	/** 二维码纠错级别 */
	qrcodeLevel?: QrErrorCorrectionLevel
	/** 二维码下方提示文案，空串不绘制 */
	qrcodeText?: string
	/** 风格 */
	type?: XqPosterType
	/** 背景色 */
	bgColor?: string
	/** 品牌名（左上角小字） */
	brand?: string
}

/** 文本行 */
export interface PosterLine {
	/** 本行文字 */
	text: string
	/** 本行文字基线在逻辑画布中的纵坐标 */
	y: number
}

/** 矩形区域 */
export interface PosterRect {
	x: number
	y: number
	width: number
	height: number
}

/** 完整布局结果：所有元素在逻辑画布中的位置 */
export interface PosterLayout {
	/** 背景色 */
	bgColor: string
	/** 强调色（价格 / 标签 / 二维码） */
	accent: string
	/** 品牌名，空串不绘制 */
	brand: string
	/** 品牌名基线纵坐标 */
	brandY: number
	/** 主标题行 */
	titleLines: PosterLine[]
	/** 描述行 */
	descLines: PosterLine[]
	/** 封面图区域，null 表示不绘制 */
	image: (PosterRect & { radius: number }) | null
	/** 现价文本 */
	price: string
	/** 原价文本 */
	originalPrice: string
	/** 原价文本的横坐标（紧跟现价右侧） */
	originalPriceX: number
	/** 价格行基线纵坐标 */
	priceY: number
	/** 标签：每个标签的矩形区域 */
	tags: (PosterRect & { text: string; baselineY: number })[]
	/** 二维码区域，null 表示不绘制 */
	qrcode: PosterRect | null
	/** 二维码模块矩阵，qrcode 为 null 时为空数组 */
	qrcodeModules: boolean[][]
	/** 二维码静区（模块数） */
	qrcodeMargin: number
	/** 二维码右侧提示文案的行（最多 2 行），空数组不绘制 */
	qrcodeTextLines: PosterLine[]
	/** 二维码提示文案的横坐标 */
	qrcodeTextX: number
	/** 海报实际内容高度（生成后按此高度校验布局是否越界的参考） */
	contentHeight: number
}

/* ------------------------------ 文本排版 ------------------------------ */

/** 宽度测量函数（由调用方注入 ctx.measureText） */
export type MeasureText = (str: string) => number

/**
 * 截断到 maxWidth 内并追加省略号。
 */
export const ellipsis = (text: string, maxWidth: number, measure: MeasureText): string => {
	if (measure(text) <= maxWidth) return text
	const dots = '…'
	const target = Math.max(0, maxWidth - measure(dots))
	let lo = 0
	let hi = text.length
	// 找最大 lo 使 measure(text.slice(0, lo)) <= target
	while (lo < hi) {
		const mid = Math.ceil((lo + hi) / 2)
		if (measure(text.slice(0, mid)) <= target) lo = mid
		else hi = mid - 1
	}
	return `${text.slice(0, lo)}${dots}`
}

/**
 * 按宽度拆行：`\n` 强制换行，逐字符累加（对中英文混排都准确），
 * 超过 maxLines 时最后一行截断加省略号。
 */
export const wrapText = (
	text: string,
	maxWidth: number,
	measure: MeasureText,
	maxLines: number,
): string[] => {
	const raw = (text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
	if (raw === '') return []
	const limit = Math.max(1, Math.floor(maxLines))
	if (limit === 1) return [ellipsis(raw.replace(/\n/g, ' '), maxWidth, measure)]

	const paragraphs = raw.split('\n')
	const lines: string[] = []

	for (let p = 0; p < paragraphs.length && lines.length < limit; p++) {
		const paragraph = paragraphs[p]
		// 空段落（连续换行）保留为一行空行，维持用户的排版意图
		if (paragraph === '') {
			if (lines.length === limit - 1) break
			lines.push('')
			continue
		}
		let rest = paragraph
		while (rest !== '' && lines.length < limit) {
			const isLast = lines.length === limit - 1
			if (measure(rest) <= maxWidth) {
				lines.push(rest)
				break
			}
			// 二分找最大可容纳前缀长度
			let lo = 1
			let hi = rest.length - 1
			while (lo < hi) {
				const mid = Math.ceil((lo + hi) / 2)
				if (measure(rest.slice(0, mid)) <= maxWidth) lo = mid
				else hi = mid - 1
			}
			if (isLast) {
				lines.push(ellipsis(rest, maxWidth, measure))
				break
			}
			lines.push(rest.slice(0, lo))
			rest = rest.slice(lo)
		}
	}

	return lines
}

/* ------------------------------ 布局计算 ------------------------------ */

/** 文本样式（字号 / 行高） */
export interface PosterTextStyle {
	size: number
	lineHeight: number
}

/** 内置字号规范 */
export const POSTER_TEXT: Record<'brand' | 'title' | 'desc' | 'price' | 'originalPrice' | 'tag' | 'qrcodeText', PosterTextStyle> = {
	brand: { size: 24, lineHeight: 34 },
	title: { size: 40, lineHeight: 58 },
	desc: { size: 26, lineHeight: 40 },
	price: { size: 48, lineHeight: 64 },
	originalPrice: { size: 24, lineHeight: 64 },
	tag: { size: 22, lineHeight: 30 },
	qrcodeText: { size: 22, lineHeight: 32 },
}

/** 排版度量依赖（由调用方按对应字体注入） */
export interface PosterMeasure {
	brand: MeasureText
	title: MeasureText
	desc: MeasureText
	price: MeasureText
	originalPrice: MeasureText
	tag: MeasureText
	qrcodeText: MeasureText
}

/** 二维码边长（含静区） */
const QR_SIZE = 180

/** 二维码静区（模块数） */
const QR_MARGIN = 2

/**
 * 计算海报布局。
 *
 * 纵向自上而下：品牌名 → 标题 → 描述 → 封面图 → 价格 → 标签 → 底部二维码条。
 * 没有的区块直接跳过并上移后续内容；底部固定高度，保证不同内容的海报高度一致。
 */
export const layoutPoster = (data: XqPosterData, measure: PosterMeasure): PosterLayout => {
	const pad = POSTER_PADDING
	const contentWidth = POSTER_WIDTH - pad * 2
	const type = data.type && POSTER_TYPE_COLORS[data.type] ? data.type : 'default'
	const accent = POSTER_TYPE_COLORS[type].accent
	const bg = data.bgColor !== undefined && data.bgColor !== '' ? data.bgColor : '#ffffff'

	const brand = (data.brand || '').trim()
	const title = (data.title || '').trim()
	const desc = (data.desc || '').trim()
	const price = (data.price || '').trim()
	const originalPrice = (data.originalPrice || '').trim()
	const qrcodeText = (data.qrcodeText || '').trim()
	const imageUrl = (data.imageUrl || '').trim()
	const qrcodeValue = data.qrcodeValue || ''

	/* ---------- 底部条：固定在海报底部 ---------- */
	// 二维码 + 右侧文案，整体垂直居中于底部条内
	const footerHeight = QR_SIZE + 24
	const footerTop = POSTER_HEIGHT - pad - footerHeight
	const qrY = footerTop + 12

	/* ---------- 二维码矩阵 ---------- */
	// 先于布局计算：内容超长时矩阵为空，二维码区域与文案都按「无二维码」处理
	let qrcodeModules: boolean[][] = []
	if (qrcodeValue !== '') {
		try {
			const level: QrErrorCorrectionLevel =
				data.qrcodeLevel === 'L' || data.qrcodeLevel === 'Q' || data.qrcodeLevel === 'H' ? data.qrcodeLevel : 'M'
			qrcodeModules = createQrMatrix(qrcodeValue, level).modules
		} catch (error) {
			// 内容超长：不绘制二维码（调用方通过 qrcodeModules 为空感知失败）
			qrcodeModules = []
		}
	}
	const hasQrcode = qrcodeModules.length > 0
	const qrcode: PosterRect | null = hasQrcode ? { x: pad, y: qrY, width: QR_SIZE, height: QR_SIZE } : null

	// 二维码右侧（无二维码时占满整行）的提示文案，最多 2 行
	const qrTextWidth = hasQrcode ? contentWidth - QR_SIZE - 32 : contentWidth
	const qrTextX = hasQrcode ? pad + QR_SIZE + 32 : pad
	const qrTextRawLines = wrapText(qrcodeText, qrTextWidth, measure.qrcodeText, 2)
	const qrTextBlockTop = footerTop + (footerHeight - qrTextRawLines.length * POSTER_TEXT.qrcodeText.lineHeight) / 2
	const qrcodeTextLines: PosterLine[] = qrTextRawLines.map((text, i) => ({
		text,
		y: qrTextBlockTop + POSTER_TEXT.qrcodeText.size * 0.8 + i * POSTER_TEXT.qrcodeText.lineHeight,
	}))

	/* ---------- 上半部分 ---------- */
	// 价格 / 标签区与底部条之间至少留 24 的间距
	const upperBottom = footerTop - 24
	let y = pad

	const brandLine = brand === '' ? '' : ellipsis(brand, contentWidth, measure.brand)
	const brandY = brandLine === '' ? 0 : y + POSTER_TEXT.brand.size * 0.8
	if (brandLine !== '') y += POSTER_TEXT.brand.lineHeight + 8

	const titleLinesRaw = title === '' ? [] : wrapText(title, contentWidth, measure.title, 2)
	const titleLines: PosterLine[] = titleLinesRaw.map((text, i) => ({
		text,
		y: y + POSTER_TEXT.title.size * 0.8 + i * POSTER_TEXT.title.lineHeight,
	}))
	y += titleLines.length * POSTER_TEXT.title.lineHeight
	if (titleLines.length > 0) y += 8

	const descLinesRaw = desc === '' ? [] : wrapText(desc, contentWidth, measure.desc, 2)
	const descLines: PosterLine[] = descLinesRaw.map((text, i) => ({
		text,
		y: y + POSTER_TEXT.desc.size * 0.8 + i * POSTER_TEXT.desc.lineHeight,
	}))
	y += descLines.length * POSTER_TEXT.desc.lineHeight
	if (descLines.length > 0) y += 16

	/* ---------- 价格 / 标签区高度（先算，供图片区确定剩余空间） ---------- */
	const hasPrice = price !== '' || originalPrice !== ''
	const priceBlockHeight = hasPrice ? POSTER_TEXT.price.lineHeight + 12 : 0
	const tagTexts = (data.tags || []).map((t) => (t || '').trim()).filter((t) => t !== '').slice(0, 3)
	const tagBlockHeight = tagTexts.length > 0 ? POSTER_TEXT.tag.lineHeight + 8 : 0
	// 价格区 + 标签区整体靠「上半部分底部」对齐：无图时贴着底部条上方，有图时贴着图片下方
	const priceBlockTop = upperBottom - priceBlockHeight - tagBlockHeight

	/* ---------- 封面图：占满标题区与价格区之间的剩余空间 ---------- */
	const imageHeight = imageUrl === '' ? 0 : Math.max(160, priceBlockTop - 16 - y)
	const image: (PosterRect & { radius: number }) | null =
		imageUrl === '' ? null : { x: pad, y, width: contentWidth, height: imageHeight, radius: 16 }

	/* ---------- 价格 ---------- */
	// 基线 = 区块顶部 + 字号（近似：字高约等于字号，底部留少量行距）
	const priceY = priceBlockTop + POSTER_TEXT.price.size
	const originalPriceX = pad + (price === '' ? 0 : measure.price(price) + 16)

	/* ---------- 标签：单行排布，放不下的标签丢弃 ---------- */
	const tagRects: PosterLayout['tags'] = []
	if (tagTexts.length > 0) {
		let tagX = pad
		const tagTop = priceBlockTop + priceBlockHeight
		for (let i = 0; i < tagTexts.length; i++) {
			const text = tagTexts[i]
			const width = Math.ceil(measure.tag(text)) + 28
			if (tagX + width > pad + contentWidth) break
			tagRects.push({
				text,
				x: tagX,
				y: tagTop,
				width,
				height: POSTER_TEXT.tag.lineHeight + 8,
				baselineY: tagTop + POSTER_TEXT.tag.size * 0.8 + 4,
			})
			tagX += width + 12
		}
	}

	const contentBottom = image === null ? priceBlockTop + priceBlockHeight + tagBlockHeight : image.y + image.height

	return {
		bgColor: bg,
		accent,
		brand: brandLine,
		brandY,
		titleLines,
		descLines,
		image,
		price,
		originalPrice,
		originalPriceX,
		priceY,
		tags: tagRects,
		qrcode,
		qrcodeModules,
		qrcodeMargin: QR_MARGIN,
		qrcodeTextLines,
		qrcodeTextX: qrTextX,
		contentHeight: Math.max(contentBottom, footerTop + footerHeight),
	}
}

/* ------------------------------ 绘制上下文 ------------------------------ */

/**
 * 绘制所需的最小上下文接口（真实 CanvasRenderingContext2D 结构兼容，可直接传入）。
 * 以结构类型声明而非直接引用全局 CanvasRenderingContext2D，单测可传入记录型假对象。
 */
export interface PosterCtx {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	drawImage(image: any, dx: number, dy: number, dWidth: number, dHeight: number): void
	fillRect(x: number, y: number, width: number, height: number): void
	beginPath(): void
	closePath(): void
	moveTo(x: number, y: number): void
	lineTo(x: number, y: number): void
	arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void
	rect(x: number, y: number, width: number, height: number): void
	clip(): void
	fill(): void
	fillText(text: string, x: number, y: number): void
	save(): void
	restore(): void
	measureText(text: string): { width: number }
	font: string
	fillStyle: string
}
