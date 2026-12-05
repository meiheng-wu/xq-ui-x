/** 导航栏占位模式：auto 在文档流占位等高，none 不占位 */
export type XqNavbarPlaceholder = 'auto' | 'none'

/** 中间内容水平对齐：center 相对整条导航栏居中（自动补偿两侧宽度差），left 紧贴左侧内容排列 */
export type XqNavbarCenterAlign = 'center' | 'left'

/** 导航栏背景设置：backgroundColor 纯色 / backgroundImage 渐变 / background 背景图 */
export interface XqNavbarBackground {
	backgroundColor?: string
	backgroundImage?: string
	background?: string
	backgroundSize?: string
}
