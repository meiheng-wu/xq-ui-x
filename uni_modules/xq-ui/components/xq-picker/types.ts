/** 选择器模式：selector-单列，multiSelector-多列独立，cascade-children 树形级联 */
export type XqPickerMode = 'selector' | 'multiSelector' | 'cascade'

/** 选项行内文字水平对齐方式，默认居中 */
export type XqPickerItemAlign = 'left' | 'center' | 'right'

/** 选项对象；selector / multiSelector 直接按列传，cascade 通过 children 树形联动 */
export interface XqPickerOption {
	/** 显示文本（fieldNames 映射后） */
	text: string
	/** 选中值；数据未提供 value 时回退为 text */
	value?: string | number
	/** 子级选项，仅 cascade 模式生效 */
	children?: XqPickerOption[]
	/** 传入的原始数据对象（不做任何改动，原样挂载；fieldNames 映射时即后端原对象） */
	raw?: unknown
}

/** 字段映射：把后端返回的自定义键映射为组件标准键，如 { text: 'label', value: 'id', children: 'child' } */
export interface XqPickerFieldNames {
	/** 显示文本字段名，默认 text */
	text?: string
	/** 选中值字段名，默认 value */
	value?: string
	/** 子级字段名，默认 children */
	children?: string
}

/** 选择结果（confirm 事件回调参数） */
export interface XqPickerConfirm {
	/** 各列选中项下标 */
	selectedIndex: number[]
	/** 各列选中项文本 */
	selectedValues: string[]
	/** 各列选中项对象（标准化后：必有 text / value，原始数据挂 raw，cascade 保留映射后的 children 树） */
	selectedOptions: XqPickerOption[]
}

/** 滚轮滚动变化事件（change 事件回调参数） */
export interface XqPickerColumnChangeEvent extends XqPickerConfirm {
	/** 本次发生滚动变化的列下标 */
	columnIndex: number
}

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqPickerInstance {
	/** 打开选择器 */
	open: () => void
	/** 关闭选择器 */
	close: () => void
}
