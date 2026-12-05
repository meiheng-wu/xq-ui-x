/**
 * 水印平铺布局计算（纯函数，便于单测）。
 *
 * 网格步长 = 文本块尺寸 + 间距；从 offset 向左/上各多铺一格，
 * 保证偏移后左上边缘也有水印；右/下多铺一格，由容器 overflow:hidden 裁掉。
 */
import type { XqWatermarkLayoutInput, XqWatermarkTile } from './types'

/** 瓦片总量上限：极小字号 + 极大容器时防止节点爆炸 */
const MAX_TILES = 400

export function buildWatermarkTiles(input: XqWatermarkLayoutInput): XqWatermarkTile[] {
	const { containerWidth, containerHeight, textWidth, textHeight } = input
	const gapX = Math.max(0, input.gapX)
	const gapY = Math.max(0, input.gapY)
	const cellW = textWidth + gapX
	const cellH = textHeight + gapY
	if (containerWidth <= 0 || containerHeight <= 0 || cellW <= 0 || cellH <= 0) return []
	if (textWidth <= 0 || textHeight <= 0) return []

	const offsetX = Math.max(0, input.offsetX)
	const offsetY = Math.max(0, input.offsetY)
	// 起始位置回退整数格，保证 offset 为任意值（含 ≥ 格宽）时左上边缘也被覆盖；
	// 容器小于一格（退化场景）时该轴改为把文本块本身居中（注意：瓦片尺寸 = 文本块尺寸，
	// 居中的必须是 text 而非 cell，否则文字会整体落在裁剪区外）
	const startX = cellW > containerWidth
		? (containerWidth - textWidth) / 2
		: offsetX - cellW * Math.ceil(offsetX / cellW)
	const startY = cellH > containerHeight
		? (containerHeight - textHeight) / 2
		: offsetY - cellH * Math.ceil(offsetY / cellH)

	// 退化居中时该轴只放一个；正常情况右/下多铺一格，由容器 overflow:hidden 裁掉
	const cols = cellW > containerWidth ? 1 : Math.ceil((containerWidth - startX) / cellW) + 1
	const rows = cellH > containerHeight ? 1 : Math.ceil((containerHeight - startY) / cellH) + 1
	const maxCols = Math.max(1, Math.min(cols, MAX_TILES))
	const maxRows = Math.max(1, Math.min(rows, Math.floor(MAX_TILES / maxCols)))

	const tiles: XqWatermarkTile[] = []
	for (let r = 0; r < maxRows; r++) {
		for (let c = 0; c < maxCols; c++) {
			tiles.push({
				x: Math.round(startX + c * cellW),
				y: Math.round(startY + r * cellH),
			})
		}
	}
	return tiles
}
