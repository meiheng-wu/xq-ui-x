/** 日历日期对象 */
export interface XqCalendarDate {
	/** 完整日期，格式 YYYY-MM-DD */
	date: string
	/** 日（1-31） */
	day: number
	/** 星期，0-6，0 为周日 */
	weekday: number
	/** 是否当前月 */
	isCurrentMonth: boolean
	/** 是否今天 */
	isToday: boolean
	/** 是否选中 */
	isSelected: boolean
}

/** 日历确认结果 */
export interface XqCalendarConfirm {
	/** 完整日期，格式 YYYY-MM-DD */
	date: string
}

/** 组件对外暴露的方法（模板 ref 的类型） */
export interface XqCalendarInstance {
	/** 打开日历弹层（disabled 时无效） */
	open: () => void
	/** 关闭弹层（等价于取消，触发 cancel 事件） */
	close: () => void
}
