/** 穿梭框数据项 */
export interface XqTransferItem {
	/** 唯一标识，用于右侧面板 v-model */
	key: string | number
	/** 显示文本 */
	label: string
	/** 是否禁用（禁用项不能勾选、不能被迁移） */
	disabled?: boolean
}

/** v-model 绑定值：右侧列表的 key 集合 */
export type XqTransferValue = (string | number)[]

/** 勾选状态变化事件负载 */
export interface XqTransferChangeEvent {
	/** 当前右侧列表的 key 集合 */
	value: XqTransferValue
	/** 迁移方向：right-左 → 右，left-右 → 左 */
	direction: 'left' | 'right'
	/** 本次迁移的数据项数组 */
	movedItems: XqTransferItem[]
}
