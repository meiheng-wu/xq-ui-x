/** 导出图片格式 */
export type XqSignatureExportFormat = 'png' | 'jpeg'

/** 书写格格线类型：tian 田字格、mi 米字格、nine 九宫格，空串关闭格线 */
export type XqSignatureGridType = '' | 'tian' | 'mi' | 'nine'

/** 格线垂直对齐：center 居中、top 顶对齐 */
export type XqSignatureGridAlign = 'center' | 'top'

/** 实例暴露方法 */
export interface XqSignatureExpose {
	/** 清空画布与撤销历史 */
	clear: () => void
	/** 撤销上一笔 */
	revoke: () => void
	/** 导出 base64 dataURL，未落笔返回空串 */
	done: () => string
	/** 组件由隐藏变为显示且布局变化后，按新尺寸重建画布 */
	resize: () => void
	/** 是否已有笔迹 */
	isEmpty: () => boolean
}
