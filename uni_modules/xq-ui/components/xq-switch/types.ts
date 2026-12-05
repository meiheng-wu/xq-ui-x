/** 开关尺寸 */
export type XqSwitchSize = 'normal' | 'small'

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqSwitchInstance {
	/** 切换开关（等价于点击，受 disabled / loading 限制） */
	toggle: () => void
}
