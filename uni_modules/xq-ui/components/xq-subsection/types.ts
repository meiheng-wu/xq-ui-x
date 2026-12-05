/** 分段项 */
export interface XqSubsectionItem {
	/** 分段文字 */
	name: string
	/** 是否禁用该项 */
	disabled?: boolean
	/** 自定义该分段宽度（数字按 px 解析，不传则均分） */
	width?: string | number
	/** 允许任意扩展字段 */
	[key: string]: unknown
}

/** 分段器形态：button 滑块按钮式 | subsection 边框分段式 */
export type XqSubsectionMode = 'button' | 'subsection'

/** 自定义样式对象 */
export type XqSubsectionStyleObject = Record<string, string>
