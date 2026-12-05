/**
 * 轮播类型定义。
 */

/** 轮播项：支持图片对象（image/title/自定义图片字段）或纯文本字符串 */
export interface XqSwiperItem {
	/** 图片地址；字段名可用 name 属性自定义 */
	image?: string
	/** 底部标题（title 属性为 true 时显示） */
	title?: string
	/** 文本内容：无图片时渲染文字面板；点击回调透传 */
	text?: string
	/** 允许任意扩展字段（name 指定的图片字段等透传） */
	[key: string]: unknown
}

/** 指示器形态：none 不渲染点；数字由 showNumber 独立控制，可与任意形态组合 */
export type XqSwiperMode = 'rect' | 'dot' | 'round' | 'none'

/** 指示器位置：'out' 渲染在容器外部下方 */
export type XqSwiperIndicatorPosition =
	| 'bottomLeft'
	| 'bottomCenter'
	| 'bottomRight'
	| 'topLeft'
	| 'topCenter'
	| 'topRight'
	| 'out'

/** 轮播方向：horizontal 水平 / vertical 垂直 */
export type XqSwiperDirection = 'horizontal' | 'vertical'

/** 轮播类型：'' 普通平铺 / card 卡片模式（非激活项缩小居中） */
export type XqSwiperType = '' | 'card'

/** 切换箭头显示时机：always 恒显示 / never 恒隐藏 */
export type XqSwiperArrow = 'always' | 'never'

/**
 * 图片裁剪模式（对齐 uni-app image mode，默认 aspectFill）。
 * 完整枚举以平台为准，这里列出常用值；其余值原样透传。
 */
export type XqSwiperImgMode =
	| 'scaleToFill'
	| 'aspectFit'
	| 'aspectFill'
	| 'widthFix'
	| 'heightFix'
	| 'top'
	| 'bottom'
	| 'center'
	| 'left'
	| 'right'

/** 自定义样式对象 */
export type XqSwiperStyleObject = Record<string, string>
