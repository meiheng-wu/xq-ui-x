/** 评分尺寸：预设档位或具体数值（px） */
export type XqRateSize = 'small' | 'normal' | 'large' | number | string

/**
 * 选中颜色：
 * - 数组长度为 3 时按 lowThreshold / highThreshold 分三段
 * - 数组长度等于星数时逐颗取色
 * - 其它长度时全部使用第一个颜色
 */
export type XqRateColors = string[] | null

/** 选中图标：分段规则与 XqRateColors 一致，值为内置图标名或图片地址 */
export type XqRateIcons = string[] | null
