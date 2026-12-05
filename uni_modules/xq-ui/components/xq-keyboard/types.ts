/** 键盘类型：number-数字键盘，card-身份证键盘，car-车牌号键盘 */
export type XqKeyboardMode = 'number' | 'card' | 'car'

/** 键盘按键类型 */
export type XqKeyboardKeyType = 'num' | 'dot' | 'card-x' | 'backspace'

/** 键盘按键 */
export interface XqKeyboardKey {
	/** 按键文本，退格键为空字符串 */
	label: string
	/** 按键类型 */
	type: XqKeyboardKeyType
	/** 是否占两格（数字键盘不带小数点且非乱序时，0 占两格） */
	wide?: boolean
	/** 是否灰色底（小数点 / 身份证 X 等功能键） */
	muted?: boolean
}

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqKeyboardInstance {
	/** 关闭键盘（写入 update:show=false，不触发 cancel 事件） */
	close: () => void
}
