/** 输入框类型（透传原生 input 的键盘类型） */
export type XqInputType = 'text' | 'number' | 'digit' | 'tel' | 'idcard' | 'email' | 'url' | 'nickname' | 'search' | 'none'
/** 输入框尺寸 */
export type XqInputSize = 'small' | 'normal' | 'large'
/** 输入框边框样式 */
export type XqInputBorder = 'surround' | 'bottom' | 'none'
/** 键盘右下角按钮文字 */
export type XqInputConfirmType = 'send' | 'search' | 'next' | 'go' | 'done'
/** 文字对齐方式 */
export type XqInputAlign = 'left' | 'center' | 'right'
/** 字数统计位置 */
export type XqInputWordLimitPosition = 'inside' | 'outside'
/** 指定输入值的格式化，返回展示用文本 */
export type XqInputFormatter = (value: string) => string
/** 从格式化文本中提取真实值 */
export type XqInputParser = (value: string) => string
/** 自定义清除图标（内置图标名或图片地址） */
export type XqInputClearIcon = string
