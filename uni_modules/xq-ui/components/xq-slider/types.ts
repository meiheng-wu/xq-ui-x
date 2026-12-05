/** 滑块选择器尺寸 */
export type XqSliderSize = 'small' | 'normal'

/** 当前数值显示位置：right-轨道右侧，top-轨道上方，bottom-轨道下方 */
export type XqSliderValuePosition = 'right' | 'top' | 'bottom'

/** 边界数值显示位置：top-轨道上方，bottom-轨道下方 */
export type XqSliderEdgeValuePosition = 'top' | 'bottom'

/** 标记项：label 为标记文本，style 为标记文本的自定义样式 */
export interface XqSliderMark {
	label: string
	style?: string
}

/** 标记集合：key 为标记数值（须在 [min, max] 内），value 为文本或 { label, style } */
export type XqSliderMarks = Map<number, string | XqSliderMark>
