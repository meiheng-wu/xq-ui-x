/**
 * 水印类型定义。
 */

/** 水印文本：字符串，或字符串数组（数组时每个元素为一行） */
export type XqWatermarkContent = string | string[]

/** 单个水印瓦片的定位（相对于容器左上角，px） */
export interface XqWatermarkTile {
	x: number
	y: number
}

/** 平铺布局计算入参 */
export interface XqWatermarkLayoutInput {
	/** 容器宽度（px） */
	containerWidth: number
	/** 容器高度（px） */
	containerHeight: number
	/** 单个水印文本块的宽度（px，未旋转的自然尺寸） */
	textWidth: number
	/** 单个水印文本块的高度（px，未旋转的自然尺寸） */
	textHeight: number
	/** 水平间距（px） */
	gapX: number
	/** 垂直间距（px） */
	gapY: number
	/** 水平偏移（px，首个完整瓦片的起始位置） */
	offsetX: number
	/** 垂直偏移（px） */
	offsetY: number
}
