/** Toast 图标类型 */
export type XqToastIconType = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading' | 'none'

/** xq-toast 组件 ref 暴露的方法（ref.show(options) / ref.hide() / ref.close()） */
export interface XqToastExpose {
	/** 显示 toast，options 合并组件 props 作为默认配置（调用参数优先） */
	show: (options?: string | Record<string, unknown>) => void
	/** 手动关闭（不触发 callback / 跳转） */
	hide: () => void
	/** hide 的别名 */
	close: () => void
}
