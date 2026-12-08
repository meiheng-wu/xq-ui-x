/**
 * 分享海报的 canvas 绘制层。
 *
 * 只依赖一个结构化的最小上下文接口 PosterCtx（真实 CanvasRenderingContext2D 结构兼容，
 * 可直接传入），不调用任何 uni / DOM API。坐标全部在 layoutPoster 产出的逻辑画布空间内。
 */
import {
	POSTER_HEIGHT,
	POSTER_PADDING,
	POSTER_TEXT,
	POSTER_WIDTH,
	type PosterCtx,
	type PosterLayout,
} from './poster'

const TEXT_PRIMARY = '#303133'
const TEXT_REGULAR = '#606266'
const TEXT_LIGHT = '#c0c4cc'
const TAG_TEXT = '#ffffff'

/** 构造 canvas font 字符串 */
const font = (size: number, bold: boolean): string => (bold ? `bold ${size}px sans-serif` : `${size}px sans-serif`)

/** 圆角矩形路径（roundRect 在 uni-app x 标为不可用，用 arcTo 手写） */
export const roundRectPath = (
	ctx: PosterCtx,
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
): void => {
	const r = Math.max(0, Math.min(radius, width / 2, height / 2))
	ctx.beginPath()
	if (r === 0) {
		ctx.rect(x, y, width, height)
		return
	}
	ctx.moveTo(x + r, y)
	ctx.lineTo(x + width - r, y)
	ctx.arcTo(x + width, y, x + width, y + r, r)
	ctx.lineTo(x + width, y + height - r)
	ctx.arcTo(x + width, y + height, x + width - r, y + height, r)
	ctx.lineTo(x + r, y + height)
	ctx.arcTo(x, y + height, x, y + height - r, r)
	ctx.lineTo(x, y + r)
	ctx.arcTo(x, y, x + r, y, r)
	ctx.closePath()
}

/** 按布局逐区块绘制；image 传 null 时跳过封面图（加载失败 / 未传入） */
export const drawPoster = (ctx: PosterCtx, layout: PosterLayout, image: unknown | null): void => {
	const pad = POSTER_PADDING

	ctx.fillStyle = layout.bgColor
	ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT)

	/* ---------- 品牌名 ---------- */
	if (layout.brand !== '') {
		ctx.font = font(POSTER_TEXT.brand.size, false)
		ctx.fillStyle = TEXT_REGULAR
		ctx.fillText(layout.brand, pad, layout.brandY)
	}

	/* ---------- 标题 ---------- */
	if (layout.titleLines.length > 0) {
		ctx.font = font(POSTER_TEXT.title.size, true)
		ctx.fillStyle = TEXT_PRIMARY
		for (let i = 0; i < layout.titleLines.length; i++) {
			ctx.fillText(layout.titleLines[i].text, pad, layout.titleLines[i].y)
		}
	}

	/* ---------- 描述 ---------- */
	if (layout.descLines.length > 0) {
		ctx.font = font(POSTER_TEXT.desc.size, false)
		ctx.fillStyle = TEXT_REGULAR
		for (let i = 0; i < layout.descLines.length; i++) {
			ctx.fillText(layout.descLines[i].text, pad, layout.descLines[i].y)
		}
	}

	/* ---------- 封面图：裁圆角后按「cover」铺满 ---------- */
	if (layout.image !== null && image !== null) {
		const box = layout.image
		ctx.save()
		roundRectPath(ctx, box.x, box.y, box.width, box.height, box.radius)
		ctx.clip()
		try {
			ctx.drawImage(image, box.x, box.y, box.width, box.height)
		} catch (error) {
			// 图片不可绘制（跨域污染等）：保持空白，不影响其余内容
		}
		ctx.restore()
	}

	/* ---------- 价格 ---------- */
	if (layout.price !== '') {
		ctx.font = font(POSTER_TEXT.price.size, true)
		ctx.fillStyle = layout.accent
		ctx.fillText(layout.price, pad, layout.priceY)
	}
	if (layout.originalPrice !== '') {
		ctx.font = font(POSTER_TEXT.originalPrice.size, false)
		ctx.fillStyle = TEXT_LIGHT
		const width = ctx.measureText(layout.originalPrice).width
		ctx.fillText(layout.originalPrice, layout.originalPriceX, layout.priceY)
		// 删除线：穿过文字中部
		const lineY = layout.priceY - POSTER_TEXT.originalPrice.size * 0.3
		ctx.fillRect(layout.originalPriceX, lineY, width, 2)
	}

	/* ---------- 标签 ---------- */
	for (let i = 0; i < layout.tags.length; i++) {
		const tag = layout.tags[i]
		ctx.fillStyle = layout.accent
		roundRectPath(ctx, tag.x, tag.y, tag.width, tag.height, tag.height / 2)
		ctx.fill()
		ctx.font = font(POSTER_TEXT.tag.size, false)
		ctx.fillStyle = TAG_TEXT
		ctx.fillText(tag.text, tag.x + 14, tag.baselineY)
	}

	/* ---------- 二维码 ---------- */
	if (layout.qrcode !== null && layout.qrcodeModules.length > 0) {
		const qr = layout.qrcode
		const modules = layout.qrcodeModules
		const count = modules.length
		const total = count + layout.qrcodeMargin * 2
		const cell = qr.width / total
		const offsetX = qr.x + layout.qrcodeMargin * cell
		const offsetY = qr.y + layout.qrcodeMargin * cell
		ctx.fillStyle = '#ffffff'
		ctx.fillRect(qr.x, qr.y, qr.width, qr.height)
		ctx.fillStyle = '#000000'
		for (let row = 0; row < count; row++) {
			for (let col = 0; col < count; col++) {
				if (modules[row][col]) {
					ctx.fillRect(offsetX + col * cell, offsetY + row * cell, cell, cell)
				}
			}
		}
	}

	/* ---------- 二维码提示文案 ---------- */
	if (layout.qrcodeTextLines.length > 0) {
		ctx.font = font(POSTER_TEXT.qrcodeText.size, false)
		ctx.fillStyle = TEXT_REGULAR
		for (let i = 0; i < layout.qrcodeTextLines.length; i++) {
			ctx.fillText(layout.qrcodeTextLines[i].text, layout.qrcodeTextX, layout.qrcodeTextLines[i].y)
		}
	}
}
