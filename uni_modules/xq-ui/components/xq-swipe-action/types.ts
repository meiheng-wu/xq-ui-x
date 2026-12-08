/**
 * 滑动操作（左滑单元格）类型定义。
 */

/** 操作按钮颜色类型：内置主题色档位 */
export type XqSwipeActionButtonType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

/** 操作按钮配置（options 属性数组项） */
export interface XqSwipeActionButton {
	/** 按钮文字 */
	text: string
	/** 颜色档位：primary / success / warning / danger / info；自定义 style / 背景色时优先自定义 */
	type?: XqSwipeActionButtonType
	/** 按钮样式对象（如 backgroundColor），优先级高于 type */
	style?: Record<string, string>
}

/** 组件实例暴露方法 */
export interface XqSwipeActionExpose {
	/** 展开操作按钮区 */
	open: () => void
	/** 收起操作按钮区 */
	close: () => void
}
