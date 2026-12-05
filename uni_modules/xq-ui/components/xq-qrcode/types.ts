/**
 * 二维码类型定义。
 */

/** 纠错级别：L 约 7% / M 约 15%（默认）/ Q 约 25% / H 约 30% 可修正，级别越高容量越小 */
export type XqQrcodeLevel = 'L' | 'M' | 'Q' | 'H'

/** 生成成功回调参数 */
export interface XqQrcodeGeneratedPayload {
	/** 模块数（4 * version + 17），矩阵尺寸 */
	moduleCount: number
	/** 实际使用的版本（1-40） */
	version: number
	/** 纠错级别 */
	level: XqQrcodeLevel
	/** 使用的掩码图案编号（0-7） */
	maskPattern: number
}
