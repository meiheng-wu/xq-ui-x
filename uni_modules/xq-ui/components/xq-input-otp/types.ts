/** 尺寸：预设档位，单元格高度 44 / 36 / 32px */
export type XqInputOtpSize = 'large' | 'default' | 'small'

/** 外观类型：描边 / 填充 / 下划线 */
export type XqInputOtpType = 'outlined' | 'filled' | 'underlined'

/** 键盘类型：映射到 uni-app input 的 type（numeric → number、decimal → digit） */
export type XqInputOtpInputMode = 'text' | 'numeric' | 'decimal' | 'tel'

/** 单字符校验函数：返回 false 的字符会被过滤 */
export type XqInputOtpValidator = ((value: string) => boolean) | null
