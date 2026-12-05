/**
 * z-index 层级配置类型。
 * 弹层类组件统一从这里取值，避免各组件各写各的导致遮挡错乱。
 */
export interface XqZIndexConfig {
	toast: number
	noNetwork: number
	/** popup 包含 popup、actionSheet、keyboard、picker 的值 */
	popup: number
	mask: number
	navbar: number
	topTips: number
	sticky: number
	indexListSticky: number
	tabbar: number
	dropdown: number
	fullScreen: number
	loadingPopup: number
	rootPortal: number
	/** 文件预览全屏查看器 */
	fileViewer: number
}
