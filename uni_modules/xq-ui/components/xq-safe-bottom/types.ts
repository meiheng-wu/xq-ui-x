/**
 * 底部安全区（xq-safe-bottom）公共类型。
 */

/** xq-safe-bottom 的 props */
export interface XqSafeBottomProps {
	/** 背景色，为空透明 */
	bgColor?: string
	/** 追加到根节点的类名 */
	customClass?: string
	/** 追加到根节点的内联样式，支持对象或字符串 */
	customStyle?: Record<string, string> | string
}
