/** 树节点数据：字段名可通过 nodeKey / labelKey / childrenKey 自定义映射 */
export interface XqTreeNodeData {
	[key: string]: unknown
}

/** 绑定值：单选 string | number（清空为 null），multiple 时为 (string | number)[] */
export type XqTreeSelectModelValue = string | number | (string | number)[] | null

/** 弹出方向：bottom-下方，top-上方，auto-按空间自动适配 */
export type XqTreeSelectPlacement = 'bottom' | 'top' | 'auto'

/** 边框样式：default-四周边框，underline-下边框，none-无边框 */
export type XqTreeSelectMode = 'default' | 'underline' | 'none'

/** 尺寸 */
export type XqTreeSelectSize = 'small' | 'normal' | 'large'
