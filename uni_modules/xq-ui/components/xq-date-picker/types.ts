/** 日期选择器绑定值：单选 string（YYYY-MM-DD），多选 / 范围为 string[] */
export type XqDatePickerValue = string | string[]

/** 日期选择器确认结果 */
export interface XqDatePickerConfirm {
	/** 选中值：单选 string，多选 / 范围 string[] */
	value: XqDatePickerValue
}

/** 快捷选项（与面板共用结构） */
export type XqDatePickerShortcut = import('../xq-date-picker-pane/types').XqDatePickerShortcut

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqDatePickerInstance {
	/** 打开选择器弹层（disabled / readonly 时无效） */
	open: () => void
	/** 关闭弹层（触发 close 事件） */
	close: () => void
}
