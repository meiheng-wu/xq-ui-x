/** 单选框值类型 */
export type XqRadioName = string | number | boolean
/** 单选框尺寸：预设档位或自定义数值（px） */
export type XqRadioSize = 'small' | 'default' | 'large' | number

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqRadioInstance {
	/** 选中（等价于点击；已选中时无动作） */
	toggle: () => void
}
