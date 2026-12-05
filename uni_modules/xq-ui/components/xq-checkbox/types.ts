/** 复选框形状 */
export type XqCheckboxShape = 'square' | 'circle'
/** 复选框尺寸：预设档位或自定义数值（px） */
export type XqCheckboxSize = 'small' | 'default' | 'large' | number

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqCheckboxInstance {
	/** 切换选中（等价于点击；在 group 内时走 group 的 min/max 裁决） */
	toggle: () => void
}
