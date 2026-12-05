/**
 * 图片类型定义。
 */

/** 图片加载结果负载（uni.getImageInfo/onload 归一化） */
export interface XqImageLoadResult {
	/** 图片宽度 px */
	width: number
	/** 图片高度 px */
	height: number
}

/** 图片填充模式（保留 uni 原生 mode 全量） */
export type XqImageFit = 'fill' | 'contain' | 'cover' | 'none' | 'scaleDown' | string

/** 点击预览的配置（对齐官方 uni.previewImage 的可选参数子集） */
export interface XqImagePreviewOptions {
	/** 指示器样式：default 圆点 / number 数字 / none，仅 App 端生效 */
	indicator?: 'default' | 'number' | 'none'
	/** 是否可循环预览；Web 端不支持 */
	loop?: boolean
	/** 长按图片显示的操作菜单项（仅 App 端） */
	longPressActions?: {
		itemList: string[]
		itemColor?: string
	}
}
