/** 标签页项（name 驱动显示，count 驱动角标） */
export interface XqTabsItem {
	/** 标签文字 */
	label: string
	/** 标签标识 */
	value?: string
	/** 是否禁用 */
	disabled?: boolean
	/** 角标数字 */
	badge?: number
	/** 是否隐藏该标签 */
	hidden?: boolean
	/** 允许任意扩展字段（name/count 等透传） */
	[key: string]: unknown
}

/** 滑块/激活项自定义样式对象 */
export type XqTabsStyleObject = Record<string, string>
