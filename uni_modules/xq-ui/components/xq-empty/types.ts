/** 空状态预设场景类型 */
export type XqEmptyMode =
	| 'car'
	| 'page'
	| 'search'
	| 'address'
	| 'wifi'
	| 'order'
	| 'coupon'
	| 'favor'
	| 'permission'
	| 'history'
	| 'news'
	| 'message'
	| 'list'
	| 'data'
	/** 兼容旧 API：网络异常场景（内置 wifi 图标 + 醒目色） */
	| 'network'

/** 空状态文字主题色类型 */
export type XqEmptyType = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'
