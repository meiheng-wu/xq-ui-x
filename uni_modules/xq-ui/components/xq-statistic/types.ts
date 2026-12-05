/**
 * 统计数值类型定义。
 */

/** 数值自定义格式化函数：返回值原样渲染，优先于 precision / 分隔符 */
export type XqStatisticFormatter = (value: number) => string | number

/** 数值区样式：CSS 字符串或键值对对象 */
export type XqStatisticValueStyle = Record<string, string> | string
