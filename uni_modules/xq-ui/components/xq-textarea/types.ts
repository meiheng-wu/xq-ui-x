/** 文本域边框样式 */
export type XqTextareaBorder = 'surround' | 'bottom' | 'none'
/** 键盘右下角按钮文字 */
export type XqTextareaConfirmType = 'return' | 'send' | 'search' | 'next' | 'go' | 'done'
/** 自适应高度配置 */
export interface XqTextareaAutosize {
	/** 最少显示行数 */
	minRows?: number
	/** 最多显示行数，超过后出现滚动 */
	maxRows?: number
}
/** 字数统计位置 */
export type XqTextareaWordLimitPosition = 'inside' | 'outside'
/** 自定义清除图标（内置图标名或图片地址） */
export type XqTextareaClearIcon = string
