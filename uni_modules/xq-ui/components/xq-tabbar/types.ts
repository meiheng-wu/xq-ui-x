/**
 * 底部标签栏类型定义。
 */

/** 标签项 */
export interface XqTabBarItem {
	/** 标签文字；不传时只显示图标 */
	text?: string
	/** 内置图标名（如 home、star）；与 iconPath 二选一，都传时优先使用图片 */
	icon?: string
	/** 未激活时的图片地址；与 icon 二选一 */
	iconPath?: string
	/** 激活时的图片地址；不传时激活态沿用 iconPath（颜色由文字体现） */
	selectedIconPath?: string
	/** 点击后跳转的原生 tabBar 页面路径；配置后点击走 uni.switchTab，激活态按当前页面路由判定 */
	pagePath?: string
	/** 徽标数字，超过 99 显示 99+ */
	count?: number
	/** 是否显示红点徽标（优先于 count） */
	isDot?: boolean
	/** 是否禁用 */
	disabled?: boolean
	/** 是否为中部凸起按钮；需同时开启组件的 mid-button */
	midButton?: boolean
	/** 单项图标大小，覆盖组件 icon-size */
	iconSize?: string | number
	/** 单项文字大小，覆盖组件 text-size */
	textSize?: string | number
	/** 单项图标与文字间距，覆盖组件 gap */
	gap?: string | number
	/** 单项宽度；任意一项设置后其余项不再自动平分 */
	width?: string | number
}

/** 切换前回调：返回 false（或 Promise reject / resolve false）阻止本次切换 */
export type XqTabbarBeforeSwitch = (index: number) => boolean | Promise<boolean>
