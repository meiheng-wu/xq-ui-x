/** 面板选择类型：单选 date/month/year，多选 dates/months/years，范围 daterange/monthrange/yearrange */
export type XqDatePickerPaneType =
	| 'date'
	| 'month'
	| 'year'
	| 'dates'
	| 'months'
	| 'years'
	| 'daterange'
	| 'monthrange'
	| 'yearrange'

/** 面板视图层级：日期视图 / 月份视图 / 年份视图（点击头部标签切换） */
export type XqDatePickerPaneView = 'date' | 'month' | 'year'

/** 绑定值：单选为 YYYY-MM-DD 字符串；多选 / 范围为 YYYY-MM-DD 数组（范围恰好 2 项） */
export type XqDatePickerPaneValue = string | string[]

/** 快捷选项 */
export interface XqDatePickerShortcut {
	/** 展示文案 */
	label: string
	/** 选中值，格式 YYYY-MM-DD */
	value: string
}

/** 日视图单元格 */
export interface XqDatePickerPaneCell {
	/** 完整日期，格式 YYYY-MM-DD */
	date: string
	/** 日（1-31） */
	day: number
	/** 星期，0-6，0 为周日 */
	weekday: number
	/** 是否当前显示月份 */
	isCurrentMonth: boolean
	/** 是否今天 */
	isToday: boolean
	/** 是否选中（多选含任一命中；范围含起止端点） */
	isSelected: boolean
	/** 是否禁用 */
	isDisabled: boolean
	/** 范围选择：是否起始端点 */
	isStart: boolean
	/** 范围选择：是否结束端点 */
	isEnd: boolean
	/** 范围选择：是否落在区间内（不含端点） */
	isInRange: boolean
	/** cellClassName 注入的自定义类名 */
	customClass: string
}

/** 月视图单元格 */
export interface XqDatePickerPaneMonthCell {
	/** 所属视图年份 */
	year: number
	/** 月（1-12） */
	month: number
	/** 是否选中 */
	isSelected: boolean
	/** 是否当前月（今天所在月） */
	isCurrent: boolean
	/** 是否禁用 */
	isDisabled: boolean
	/** 范围选择：是否起始端点 */
	isStart: boolean
	/** 范围选择：是否结束端点 */
	isEnd: boolean
	/** 范围选择：是否落在区间内（不含端点） */
	isInRange: boolean
	/** cellClassName 注入的自定义类名 */
	customClass: string
}

/** 年视图单元格 */
export interface XqDatePickerPaneYearCell {
	/** 年份 */
	year: number
	/** 是否选中 */
	isSelected: boolean
	/** 是否今年 */
	isCurrent: boolean
	/** 是否禁用 */
	isDisabled: boolean
	/** 范围选择：是否起始端点 */
	isStart: boolean
	/** 范围选择：是否结束端点 */
	isEnd: boolean
	/** 范围选择：是否落在区间内（不含端点） */
	isInRange: boolean
	/** cellClassName 注入的自定义类名 */
	customClass: string
}

/** cellClassName 回调入参（日视图） */
export interface XqDatePickerPaneCellContext {
	/** 完整日期，格式 YYYY-MM-DD */
	date: string
	/** 日（1-31） */
	day: number
	/** 星期，0-6，0 为周日 */
	weekday: number
	/** 是否当前显示月份 */
	isCurrentMonth: boolean
	/** 是否今天 */
	isToday: boolean
	/** 是否选中 */
	isSelected: boolean
	/** 是否禁用 */
	isDisabled: boolean
}

/** cellClassName 回调入参（月视图） */
export interface XqDatePickerPaneMonthCellContext {
	/** 视图年份 */
	year: number
	/** 月（1-12） */
	month: number
	/** 锚定日期（当月 1 日，YYYY-MM-DD） */
	date: string
	/** 是否选中 */
	isSelected: boolean
	/** 是否禁用 */
	isDisabled: boolean
}

/** cellClassName 回调入参（年视图） */
export interface XqDatePickerPaneYearCellContext {
	/** 年份 */
	year: number
	/** 锚定日期（当年 1 月 1 日，YYYY-MM-DD） */
	date: string
	/** 是否选中 */
	isSelected: boolean
	/** 是否禁用 */
	isDisabled: boolean
}

/** 面板视图变化事件（翻年 / 翻月 / 切换视图层级） */
export interface XqDatePickerPanePanelChange {
	/** 视图年份 */
	year: number
	/** 视图月份（1-12，年视图下为视图年份所在月） */
	month: number
	/** 当前视图层级 */
	mode: XqDatePickerPaneView
}

/** 范围选择过程事件（calendar-change） */
export interface XqDatePickerPaneCalendarChange {
	/** 已选起始（仅选了起点时为该起点） */
	rangeStart: string
	/** 已选结束（未完成时为空串） */
	rangeEnd: string
	/** 是否仍在选择结束日期 */
	selecting: boolean
}
