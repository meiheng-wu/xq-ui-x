/**
 * 颜色选择面板（xq-color-picker-panel）公共类型。
 */

import type { XqColorFormat } from '../../libs/function/colorPicker'

/** 预定义颜色项（组件内部归一化后的结构） */
export interface XqColorPickerPredefineItem {
	/** 色块样式（背景色，含透明度时叠加棋盘格） */
	style: string
	/** 原始颜色字符串 */
	color: string
	/** 解析失败（置灰） */
	invalid: boolean
}

/** xq-color-picker-panel 的 props */
export interface XqColorPickerPanelProps {
	/** 绑定值（v-model）：支持 hex / rgba / hsl / hsv 等格式字符串 */
	modelValue?: string
	/** 是否显示透明度滑块 */
	showAlpha?: boolean
	/** 写入 v-model 的颜色格式；留空按绑定值原始形态回写 */
	colorFormat?: XqColorFormat | ''
	/** 预定义颜色（颜色字符串数组），点击后立即应用并提交 */
	predefine?: string[]
	/** 是否禁用 */
	disabled?: boolean
	/** 面板是否带边框与背景 */
	border?: boolean
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式 */
	customStyle?: string
}
