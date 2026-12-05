/**
 * 瀑布流类型定义。
 */

/** 瀑布流单项数据 */
export interface XqWaterfallItem {
	/** 唯一标识 */
	key?: string
	/** 图片地址 */
	image?: string
	/** 图片原始宽度（px），与 imgHeight 一起用于按列宽精确预估高度，消除图片加载前后的布局跳动 */
	imgWidth?: number
	/** 图片原始高度（px） */
	imgHeight?: number
	/** 标题 */
	title?: string
	/** 描述文字 */
	desc?: string
	/** 其他业务字段 */
	extra?: Record<string, string | number>
}

/** 列测量结果：供业务侧读取每列累计高度 */
export interface XqWaterfallColumn {
	/** 列下标 */
	index: number
	/** 该列已累计的高度（px，不含列间距） */
	height: number
}
