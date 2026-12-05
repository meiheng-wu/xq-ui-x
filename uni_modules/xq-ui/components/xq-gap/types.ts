/**
 * 间距（xq-gap）公共类型。
 */

/** xq-gap 的 props */
export interface XqGapProps {
	/** 高度，数字按 px */
	height?: number
	/** 背景色，主题色名或色值；为空透明 */
	bgColor?: string
	/** 追加到根节点的类名 */
	customClass?: string
}
